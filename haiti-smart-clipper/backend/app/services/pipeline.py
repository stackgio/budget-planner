"""Job handlers that tie the services together: process, ingest_url, transcribe, analyze, export."""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any, Optional

from sqlalchemy import select

from ..db import session_scope
from ..models import Analysis, Clip, Export, Job, Transcript, Video
from ..settings_store import load_settings
from . import media
from .jobs import FINISH_HOOKS, JobContext, enqueue, register
from .storage import video_dir

log = logging.getLogger("hsc.pipeline")


def _set_video(video_id: int, **fields: Any) -> None:
    with session_scope() as s:
        v = s.get(Video, video_id)
        if v is not None:
            for k, val in fields.items():
                setattr(v, k, val)


# --------------------------------------------------------------------------- process

@register("process")
def process_video(ctx: JobContext, params: dict) -> dict:
    """Probe the media, make a thumbnail, waveform and (if needed) a browser preview proxy."""
    video_id = params["video_id"]
    settings = load_settings()
    with session_scope() as s:
        v = s.get(Video, video_id)
        if v is None or not v.file_path:
            raise RuntimeError("video has no local file")
        src = Path(v.file_path)
    _set_video(video_id, status="processing", error=None)
    ctx.progress(0.02, "Reading media metadata (ffprobe)", force=True)
    p = media.probe(src)
    if not p.has_audio:
        log.warning("video %s has no audio stream", video_id)
    _set_video(
        video_id, duration=p.duration, width=p.width, height=p.height, fps=p.fps,
        video_codec=p.video_codec, audio_codec=p.audio_codec, has_audio=p.has_audio,
        media_info=p.to_dict(), size_bytes=src.stat().st_size,
    )
    ctx.check_cancel()
    vdir = video_dir(video_id)
    if p.has_video:
        ctx.progress(0.08, "Generating thumbnail", force=True)
        thumb = media.make_thumbnail(src, vdir / "thumbnail.jpg", at=min(p.duration * 0.1, 30.0))
        _set_video(video_id, thumbnail_path=str(thumb))
    ctx.check_cancel()
    if p.has_audio:
        ctx.progress(0.15, "Computing audio waveform", force=True)
        peaks = media.waveform_peaks(src, duration=p.duration)
        _set_video(video_id, waveform=peaks)
    ctx.check_cancel()
    if settings.create_preview_proxy and p.has_video and media.needs_browser_proxy(src, p):
        cb = ctx.sub(0.3, 1.0, "Creating browser preview (720p proxy)")
        proxy = media.make_preview_proxy(src, vdir / "preview.mp4", duration=p.duration, has_audio=p.has_audio,
                                         on_progress=cb, should_cancel=ctx.should_cancel)
        _set_video(video_id, preview_path=str(proxy))
    _set_video(video_id, status="ready")
    if settings.auto_transcribe and p.has_audio:
        enqueue("transcribe", video_id=video_id, params={"video_id": video_id})
    return {"duration": p.duration, "width": p.width, "height": p.height}


def _on_video_job_finish(job_id: int, status: str, error: Optional[str], params: dict, video_id: Optional[int]) -> None:
    vid = params.get("video_id") or video_id
    if not vid:
        return
    if status == "failed":
        _set_video(vid, status="error", error=error)
    elif status == "cancelled":
        with session_scope() as s:
            v = s.get(Video, vid)
            if v is not None and v.status in ("processing", "downloading", "transcribing", "analyzing"):
                v.status = "ready" if v.duration else "error"
                if not v.duration:
                    v.error = "Cancelled before processing finished"


for _t in ("process", "ingest_url"):
    FINISH_HOOKS[_t] = _on_video_job_finish


def _on_transcribe_finish(job_id, status, error, params, video_id):
    vid = params.get("video_id") or video_id
    with session_scope() as s:
        v = s.get(Video, vid)
        if v is None:
            return
        has_tr = s.scalar(select(Transcript.id).where(Transcript.video_id == vid)) is not None
        if status == "completed":
            v.status = "transcribed"
        elif status == "failed":
            v.status = "transcribed" if has_tr else "ready"
            v.error = f"Transcription failed: {error}"
        else:
            v.status = "transcribed" if has_tr else "ready"


def _on_analyze_finish(job_id, status, error, params, video_id):
    vid = params.get("video_id") or video_id
    with session_scope() as s:
        v = s.get(Video, vid)
        if v is None:
            return
        if status == "completed":
            v.status = "analyzed"
            v.error = None
        else:
            v.status = "transcribed"
            if status == "failed":
                v.error = f"Analysis failed: {error}"


FINISH_HOOKS["transcribe"] = _on_transcribe_finish
FINISH_HOOKS["analyze"] = _on_analyze_finish


# Import the remaining handlers so they register themselves.
from . import ingest as _ingest  # noqa: E402,F401
from . import transcribe as _transcribe  # noqa: E402,F401
from .analysis import pipeline as _analysis  # noqa: E402,F401
from . import export as _export  # noqa: E402,F401

__all__ = ["process_video", "Analysis", "Clip", "Export", "Job"]
