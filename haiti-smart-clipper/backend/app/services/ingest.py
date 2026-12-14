"""URL ingestion via yt-dlp (YouTube, YouTube live replays, public Facebook / TikTok videos).

Only publicly accessible media is retrieved. We never pass cookies or credentials, never
bypass DRM, and refuse currently-live streams (the replay can be imported when it ends).
Errors are translated into plain-language messages that suggest manual upload.
"""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any, Optional
from urllib.parse import urlparse

from ..db import session_scope
from ..models import Video
from ..settings_store import load_settings
from .jobs import JobContext, enqueue, register
from .media import Cancelled, sha256_file
from .storage import ensure_capacity, video_dir

SUPPORTED_HOSTS = {
    "youtube": ("youtube.com", "youtu.be", "m.youtube.com", "music.youtube.com"),
    "facebook": ("facebook.com", "fb.watch", "m.facebook.com", "web.facebook.com"),
    "tiktok": ("tiktok.com", "vm.tiktok.com", "m.tiktok.com"),
}

MANUAL_HINT = " You can download the video through an authorized method and use the manual upload instead."


class IngestError(RuntimeError):
    pass


def classify_url(url: str) -> str:
    try:
        parsed = urlparse(url.strip())
    except ValueError as e:
        raise IngestError("This is not a valid URL." + MANUAL_HINT) from e
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise IngestError("Only http(s) links are supported." + MANUAL_HINT)
    host = parsed.netloc.lower().split(":")[0]
    if host.startswith("www."):
        host = host[4:]
    for platform, hosts in SUPPORTED_HOSTS.items():
        if any(host == h or host.endswith("." + h) for h in hosts):
            return platform
    raise IngestError(
        f"Links from {host} are not supported. Supported: YouTube, Facebook and TikTok public videos." + MANUAL_HINT
    )


def friendly_error(msg: str) -> str:
    m = msg.lower()
    if "private" in m or "login" in m or "sign in" in m or "cookies" in m or "age" in m and "confirm" in m:
        reason = "This video requires a login or is private, so it cannot be retrieved automatically."
    elif "drm" in m:
        reason = "This video is DRM-protected and cannot be retrieved."
    elif "is live" in m or "live event will begin" in m or "premieres in" in m:
        reason = "This livestream has not finished. Import the replay after the broadcast ends."
    elif "unsupported url" in m:
        reason = "This link is not a supported video page."
    elif "403" in m or "forbidden" in m or "proxy" in m or "unable to download webpage" in m or "connection" in m:
        reason = "The platform refused the request or the network blocked it."
    elif "not available" in m or "removed" in m or "404" in m:
        reason = "The video is unavailable (removed, geo-blocked or region-restricted)."
    else:
        reason = "The video could not be retrieved."
    detail = re.sub(r"\x1b\[[0-9;]*m", "", msg).strip()
    return f"{reason}{MANUAL_HINT} (Details: {detail[:300]})"


def _ydl_base_opts() -> dict[str, Any]:
    return {
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "socket_timeout": 30,
        "retries": 3,
        # Never use cookies or credentials: only publicly authorized retrieval.
        "cookiefile": None,
    }


def fetch_info(url: str) -> dict[str, Any]:
    import yt_dlp

    try:
        with yt_dlp.YoutubeDL({**_ydl_base_opts(), "skip_download": True}) as ydl:
            info = ydl.extract_info(url, download=False)
    except Exception as e:  # noqa: BLE001
        raise IngestError(friendly_error(str(e))) from e
    if info is None:
        raise IngestError("No video information was returned." + MANUAL_HINT)
    if info.get("_type") == "playlist":
        raise IngestError("Playlists are not supported; paste the link of a single video." + MANUAL_HINT)
    live = info.get("live_status")
    if live in ("is_live", "is_upcoming"):
        raise IngestError("This livestream is still live or upcoming. Import the replay once it has ended." + MANUAL_HINT)
    return info


def info_to_fields(info: dict[str, Any], platform: str) -> dict[str, Any]:
    upload_date = info.get("upload_date")
    pub = f"{upload_date[:4]}-{upload_date[4:6]}-{upload_date[6:]}" if upload_date and len(upload_date) == 8 else None
    uploader = info.get("uploader") or info.get("channel") or info.get("creator")
    return {
        "title": (info.get("title") or "Untitled")[:500],
        "uploader": uploader,
        "publication_date": pub,
        "remote_thumbnail_url": info.get("thumbnail"),
        "duration": info.get("duration"),
        "source_attribution": f"{uploader or 'Unknown source'} — {platform.capitalize()} — {info.get('webpage_url') or ''}".strip(),
    }


@register("ingest_url")
def ingest_url(ctx: JobContext, params: dict) -> dict:
    import yt_dlp

    video_id = params["video_id"]
    url = params["url"]
    settings = load_settings()
    platform = classify_url(url)
    with session_scope() as s:
        v = s.get(Video, video_id)
        v.status = "downloading"
        v.error = None
    ctx.progress(0.01, "Fetching video information", force=True)
    info = fetch_info(url)
    fields = info_to_fields(info, platform)
    with session_scope() as s:
        v = s.get(Video, video_id)
        for k, val in fields.items():
            if val is not None:
                setattr(v, k, val)
    approx = info.get("filesize") or info.get("filesize_approx") or 0
    ensure_capacity(settings.max_storage_gb, int(approx))
    out_dir = video_dir(video_id)

    def hook(d: dict) -> None:
        if ctx.should_cancel():
            raise Cancelled("cancelled")
        if d.get("status") == "downloading":
            total = d.get("total_bytes") or d.get("total_bytes_estimate") or 0
            done = d.get("downloaded_bytes") or 0
            if total:
                ctx.progress(0.05 + 0.9 * done / total, f"Downloading ({done / 1e6:.0f} / {total / 1e6:.0f} MB)")

    opts = {
        **_ydl_base_opts(),
        "format": "bv*[height<=1080]+ba/b[height<=1080]/bv*+ba/b",
        "merge_output_format": "mp4",
        "outtmpl": str(out_dir / "source.%(ext)s"),
        "progress_hooks": [hook],
    }
    try:
        with yt_dlp.YoutubeDL(opts) as ydl:
            ydl.download([url])
    except Cancelled:
        raise
    except Exception as e:  # noqa: BLE001
        if "cancelled" in str(e):
            raise Cancelled("cancelled") from e
        raise IngestError(friendly_error(str(e))) from e
    files = [p for p in out_dir.glob("source.*") if p.suffix not in (".part", ".ytdl", ".json")]
    if not files:
        raise IngestError("Download finished but no media file was produced." + MANUAL_HINT)
    path = max(files, key=lambda p: p.stat().st_size)
    ctx.progress(0.97, "Checking for duplicates", force=True)
    digest = sha256_file(path)
    with session_scope() as s:
        v = s.get(Video, video_id)
        v.file_path = str(path)
        v.sha256 = digest
        v.size_bytes = path.stat().st_size
        v.original_filename = path.name
    enqueue("process", video_id=video_id, params={"video_id": video_id})
    return {"file": str(path), "platform": platform}


def normalize_url(url: str) -> str:
    return url.strip()


def find_existing_by_url(s, url: str) -> Optional[Video]:
    from sqlalchemy import select

    return s.scalar(select(Video).where(Video.source_url == normalize_url(url)))


def thumbnail_exists(v: Video) -> bool:
    return bool(v.thumbnail_path and Path(v.thumbnail_path).exists())
