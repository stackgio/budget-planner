"""Video export with FFmpeg.

* Every piece (clip, intro, outro) is re-encoded with identical parameters, which gives
  frame-accurate cuts and lets pieces be joined losslessly with the concat demuxer.
* ``youtube_1080p`` (default): 1920x1080, 16:9, 30 fps, H.264 High, AAC 48 kHz stereo,
  8-12 Mbps. ``original``: the source's own resolution and frame rate at high quality.
* Aspect ratio is preserved with letter/pillar-boxing (never stretched or cropped), and the
  original picture (including any source watermark) is left untouched.
* Audio is the original audio unless loudness normalization is selected.
"""

from __future__ import annotations

import json
import re
import shutil
import unicodedata
import zipfile
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Optional

from ..config import env
from ..db import session_scope
from ..models import Clip, Export, Transcript, Video
from ..settings_store import load_settings
from . import media
from .jobs import JobContext, register
from .timeutil import format_srt_timestamp, format_timestamp
from .transcript_utils import subtitle_cues, text_between

FONT_NAME = "DejaVu Sans"


@dataclass
class ExportOptions:
    preset: str = "youtube_1080p"          # youtube_1080p | original
    video_bitrate_mbps: float = 10.0
    normalize_audio: bool = False
    burn_subtitles: bool = False
    subtitle_font_size: int = 48
    subtitle_position: str = "bottom"
    logo_path: Optional[str] = None
    logo_position: str = "top-right"
    intro_video_path: Optional[str] = None
    outro_video_path: Optional[str] = None

    @classmethod
    def from_dict(cls, d: dict[str, Any]) -> "ExportOptions":
        return cls(**{k: v for k, v in d.items() if k in cls.__dataclass_fields__})


@dataclass
class Target:
    width: int
    height: int
    fps: float
    bitrate_mbps: Optional[float]   # None -> CRF quality mode
    crf: int = 17


def target_for(preset: str, probe_: media.ProbeResult, bitrate: float) -> Target:
    if preset == "original":
        w = int(probe_.width or 1920)
        h = int(probe_.height or 1080)
        fps = round(probe_.fps or 30.0, 3)
        if fps <= 0 or fps > 120:
            fps = 30.0
        return Target(w - w % 2, h - h % 2, fps, None)
    return Target(1920, 1080, 30.0, max(8.0, min(12.0, bitrate)))


def slugify(text: str, max_len: int = 50) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    text = re.sub(r"[^A-Za-z0-9]+", "-", text).strip("-").lower()
    return (text[:max_len].rstrip("-")) or "clip"


def _ff_escape(path: str) -> str:
    """Escape a path for use inside a single-quoted ffmpeg filter option value."""
    return path.replace("\\", "/").replace(":", "\\:")


def _safe_subtitle_copy(srt: Path) -> Path:
    """Copy subtitles to a name without quotes/commas/brackets so the filter graph parses reliably."""
    import uuid

    from .storage import tmp_path

    dst = tmp_path(f"sub_{uuid.uuid4().hex}.srt")
    shutil.copyfile(srt, dst)
    return dst


def _logo_xy(pos: str, margin: int = 30) -> str:
    return {
        "top-left": f"{margin}:{margin}",
        "top-right": f"W-w-{margin}:{margin}",
        "bottom-left": f"{margin}:H-h-{margin}",
        "bottom-right": f"W-w-{margin}:H-h-{margin}",
    }.get(pos, f"W-w-{margin}:{margin}")


def encode_piece(src: Path, out: Path, *, start: float, end: float, target: Target, opts: ExportOptions,
                 src_probe: media.ProbeResult, srt_path: Optional[Path] = None, use_logo: bool = True,
                 on_progress: Optional[Callable[[float], None]] = None,
                 should_cancel: Optional[Callable[[], bool]] = None) -> Path:
    """Encode [start, end) of ``src`` to ``out`` with the common export parameters."""
    duration = end - start
    if duration <= 0:
        raise media.MediaError("clip has zero or negative duration")
    W, H, fps = target.width, target.height, target.fps
    args: list[str] = []
    # Input 0: source (input seeking + re-encode = frame-accurate in modern ffmpeg).
    if src_probe.has_video:
        args += ["-ss", f"{start:.3f}", "-t", f"{duration:.3f}", "-i", str(src)]
    else:
        args += ["-f", "lavfi", "-t", f"{duration:.3f}", "-i", f"color=c=black:s={W}x{H}:r={fps}"]
        args += ["-ss", f"{start:.3f}", "-t", f"{duration:.3f}", "-i", str(src)]
    audio_input = 0 if src_probe.has_video else 1
    next_input = 1 if src_probe.has_video else 2
    has_audio = src_probe.has_audio
    if not has_audio:
        args += ["-f", "lavfi", "-t", f"{duration:.3f}", "-i", "anullsrc=r=48000:cl=stereo"]
        audio_input = next_input
        next_input += 1
    logo_input = None
    if use_logo and opts.logo_path and Path(opts.logo_path).exists():
        args += ["-i", opts.logo_path]
        logo_input = next_input
        next_input += 1

    vf = [
        f"scale={W}:{H}:force_original_aspect_ratio=decrease:flags=lanczos",
        f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:color=black",
        "setsar=1",
        f"fps={fps}",
    ]
    safe_srt: Optional[Path] = None
    if srt_path is not None:
        safe_srt = _safe_subtitle_copy(srt_path)
        srt_path = safe_srt
        align = 8 if opts.subtitle_position == "top" else 2
        # The setting is in pixels at 1080 lines; libass measures SRT styles on a 288-line canvas.
        ass_size = max(6, round(opts.subtitle_font_size * 288 / 1080))
        style = (f"FontName={FONT_NAME},FontSize={ass_size},PrimaryColour=&H00FFFFFF,"
                 f"OutlineColour=&H00000000,BorderStyle=1,Outline=2,Shadow=0,Alignment={align},MarginV=16")
        vf.append(f"subtitles=filename='{_ff_escape(str(srt_path))}':force_style='{style}'")
    fc = f"[0:v]{','.join(vf)}[base]"
    if logo_input is not None:
        logo_w = max(64, int(W * 0.12))
        fc += (f";[{logo_input}:v]scale={logo_w}:-1,format=rgba[logo];"
               f"[base][logo]overlay={_logo_xy(opts.logo_position)}:format=auto[vout]")
    else:
        fc += ";[base]null[vout]"
    afilters = ["aresample=48000"]
    if opts.normalize_audio and has_audio:
        afilters.insert(0, "loudnorm=I=-16:TP=-1.5:LRA=11")
    fc += f";[{audio_input}:a]{','.join(afilters)},aformat=sample_rates=48000:channel_layouts=stereo[aout]"

    args += ["-filter_complex", fc, "-map", "[vout]", "-map", "[aout]"]
    args += ["-c:v", "libx264", "-preset", "medium", "-profile:v", "high", "-pix_fmt", "yuv420p",
             "-r", f"{fps}", "-g", str(int(round(fps * 2))), "-video_track_timescale", "90000"]
    if target.bitrate_mbps:
        b = target.bitrate_mbps
        args += ["-b:v", f"{b:g}M", "-maxrate", f"{min(12.0, b * 1.2):g}M", "-bufsize", f"{b * 2:g}M"]
    else:
        args += ["-crf", str(target.crf)]
    args += ["-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
             "-t", f"{duration:.3f}", "-movflags", "+faststart", str(out)]
    out.parent.mkdir(parents=True, exist_ok=True)
    try:
        media.run_ffmpeg(args, duration=duration, on_progress=on_progress, should_cancel=should_cancel)
    finally:
        if safe_srt is not None:
            safe_srt.unlink(missing_ok=True)
    return out


def concat_pieces(pieces: list[Path], out: Path) -> Path:
    """Losslessly join pieces encoded with identical parameters."""
    if len(pieces) == 1:
        shutil.copyfile(pieces[0], out)
        return out
    lst = out.with_suffix(".concat.txt")
    lst.write_text("".join(f"file '{str(p).replace(chr(39), chr(39) + chr(92) + chr(39) + chr(39))}'\n" for p in pieces))
    try:
        media.run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy",
                          "-movflags", "+faststart", str(out)])
    finally:
        lst.unlink(missing_ok=True)
    return out


def srt_for_ranges(sentences: list[dict], ranges: list[tuple[float, float]], *, initial_offset: float = 0.0,
                   gaps: Optional[list[float]] = None) -> str:
    """SRT for a sequence of source ranges played back-to-back (clip-relative times)."""
    lines, idx, offset = [], 1, initial_offset
    for i, (a, b) in enumerate(ranges):
        for s, e, text in subtitle_cues(sentences):
            if e <= a or s >= b:
                continue
            cs, ce = max(s, a) - a + offset, min(e, b) - a + offset
            if ce - cs < 0.05:
                continue
            lines.append(f"{idx}\n{format_srt_timestamp(cs)} --> {format_srt_timestamp(ce)}\n{_wrap(text)}\n")
            idx += 1
        offset += (b - a) + (gaps[i] if gaps else 0.0)
    return "\n".join(lines)


def _wrap(text: str, width: int = 42) -> str:
    words, out, cur = text.split(), [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > width:
            out.append(cur)
            cur = w
        else:
            cur = f"{cur} {w}".strip()
    if cur:
        out.append(cur)
    return "\n".join(out)


def credits_text(video: dict, clips: list[dict]) -> str:
    lines = [
        "SOURCE CREDITS / KREDI SOUS",
        "",
        f"Original title: {video['title']}",
        f"Source: {video.get('source_url') or video.get('original_filename') or 'local upload'}",
        f"Attribution: {video.get('source_attribution') or video.get('uploader') or 'not specified'}",
        f"Publication date: {video.get('publication_date') or 'unknown'}",
        f"Footage permission status: {video.get('permission_status', 'unknown')}",
    ]
    if video.get("permission_notes"):
        lines.append(f"Permission notes: {video['permission_notes']}")
    lines += ["", "Clips:"]
    for c in clips:
        lines.append(f"- {c['title']} [{format_timestamp(c['start'])} - {format_timestamp(c['end'])}]")
    lines += ["", "Reminder: extracting footage does not by itself grant permission to republish it.",
              "Rapèl: ekstrè yon videyo pa ba ou otomatikman dwa pou pibliye l ankò."]
    return "\n".join(lines) + "\n"


@dataclass
class ExportContext:
    src: Path
    probe: media.ProbeResult
    target: Target
    opts: ExportOptions
    sentences: list[dict]
    video: dict
    work: Path
    files: list[dict] = field(default_factory=list)


def _record(ec: ExportContext, path: Path, kind: str, clip_id: Optional[int] = None) -> None:
    ec.files.append({"name": path.name, "relpath": str(path.relative_to(ec.work)), "kind": kind,
                     "size": path.stat().st_size, "clip_id": clip_id})


def _bookend(ec: ExportContext, which: str, ctx: Optional[JobContext]) -> Optional[Path]:
    path = ec.opts.intro_video_path if which == "intro" else ec.opts.outro_video_path
    if not path:
        return None
    p = Path(path)
    if not p.exists():
        raise media.MediaError(f"{which} video not found: {path}")
    pr = media.probe(p)
    out = ec.work / "_pieces" / f"{which}.mp4"
    if not out.exists():
        encode_piece(p, out, start=0.0, end=pr.duration, target=ec.target, opts=ec.opts, src_probe=pr,
                     use_logo=False, should_cancel=ctx.should_cancel if ctx else None)
    return out


def export_clip_package(ec: ExportContext, clip: dict, index: int, ctx: Optional[JobContext],
                        progress: Optional[Callable[[float], None]]) -> Path:
    """Export one clip and its package files into ``work/NN_slug/``."""
    folder = ec.work / f"{index:02d}_{slugify(clip['title'])}"
    folder.mkdir(parents=True, exist_ok=True)
    start, end = clip["start"], clip["end"]
    srt_text = srt_for_ranges(ec.sentences, [(start, end)])
    srt = folder / "subtitles.srt"
    srt.write_text(srt_text, encoding="utf-8")
    burn = srt if (ec.opts.burn_subtitles and srt_text.strip()) else None
    intro = _bookend(ec, "intro", ctx)
    outro = _bookend(ec, "outro", ctx)
    body = ec.work / "_pieces" / f"clip_{clip['id']}.mp4"
    encode_piece(ec.src, body, start=start, end=end, target=ec.target, opts=ec.opts, src_probe=ec.probe,
                 srt_path=burn, on_progress=progress, should_cancel=ctx.should_cancel if ctx else None)
    mp4 = folder / f"{slugify(clip['title'])}.mp4"
    concat_pieces([p for p in (intro, body, outro) if p], mp4)
    if intro:
        # Shift the sidecar subtitles by the intro length.
        srt.write_text(srt_for_ranges(ec.sentences, [(start, end)], initial_offset=media.probe(intro).duration),
                       encoding="utf-8")
    _record(ec, mp4, "video", clip["id"])
    thumb = media.make_thumbnail(mp4, folder / "thumbnail.jpg",
                                 at=(media.probe(intro).duration if intro else 0) + min(1.0, (end - start) / 2),
                                 width=1280)
    _record(ec, thumb, "thumbnail", clip["id"])
    transcript = text_between(ec.sentences, start, end) or clip.get("transcript_text", "")
    (folder / "transcript.txt").write_text(
        f"{clip['title']}\n{format_timestamp(start)} - {format_timestamp(end)}\n\n{transcript}\n", encoding="utf-8")
    _record(ec, folder / "transcript.txt", "transcript", clip["id"])
    _record(ec, srt, "subtitles", clip["id"])
    (folder / "youtube_title.txt").write_text((clip.get("youtube_title_ht") or clip["title"]) + "\n", encoding="utf-8")
    _record(ec, folder / "youtube_title.txt", "title", clip["id"])
    (folder / "intro_ht.txt").write_text((clip.get("intro_ht") or "") + "\n", encoding="utf-8")
    _record(ec, folder / "intro_ht.txt", "intro", clip["id"])
    (folder / "credits.txt").write_text(credits_text(ec.video, [clip]), encoding="utf-8")
    _record(ec, folder / "credits.txt", "credits", clip["id"])
    meta = {
        **{k: clip[k] for k in ("id", "title", "start", "end", "summary_ht", "importance", "reason", "category",
                                "speakers", "youtube_title_ht", "intro_ht", "verification_status",
                                "verification_notes", "source_attribution", "context_warning") if k in clip},
        "duration": round(end - start, 3),
        "start_timestamp": format_timestamp(start),
        "end_timestamp": format_timestamp(end),
        "source": {k: ec.video.get(k) for k in ("title", "source_url", "uploader", "publication_date",
                                                "source_attribution", "permission_status")},
        "export": {"preset": ec.opts.preset, "width": ec.target.width, "height": ec.target.height,
                   "fps": ec.target.fps, "burned_subtitles": bool(burn), "intro": bool(intro), "outro": bool(outro),
                   "audio_normalized": ec.opts.normalize_audio},
        "exported_at": datetime.now(timezone.utc).isoformat(),
    }
    (folder / "metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    _record(ec, folder / "metadata.json", "metadata", clip["id"])
    return mp4


def export_combined(ec: ExportContext, clips: list[dict], ctx: Optional[JobContext],
                    progress: Optional[Callable[[float], None]]) -> Path:
    folder = ec.work / "combined"
    folder.mkdir(parents=True, exist_ok=True)
    intro = _bookend(ec, "intro", ctx)
    outro = _bookend(ec, "outro", ctx)
    pieces: list[Path] = [intro] if intro else []
    total = sum(c["end"] - c["start"] for c in clips) or 1.0
    done = 0.0
    for c in clips:
        rel_srt = None
        if ec.opts.burn_subtitles:
            text = srt_for_ranges(ec.sentences, [(c["start"], c["end"])])
            if text.strip():
                rel_srt = ec.work / "_pieces" / f"sub_{c['id']}.srt"
                rel_srt.parent.mkdir(parents=True, exist_ok=True)
                rel_srt.write_text(text, encoding="utf-8")
        piece = ec.work / "_pieces" / f"combined_{c['id']}.mp4"
        span = c["end"] - c["start"]
        base = done

        def cb(p: float, base=base, span=span) -> None:
            if progress:
                progress((base + p * span) / total)
        encode_piece(ec.src, piece, start=c["start"], end=c["end"], target=ec.target, opts=ec.opts,
                     src_probe=ec.probe, srt_path=rel_srt, on_progress=cb,
                     should_cancel=ctx.should_cancel if ctx else None)
        pieces.append(piece)
        done += span
    if outro:
        pieces.append(outro)
    out = folder / "combined.mp4"
    concat_pieces(pieces, out)
    _record(ec, out, "video")
    intro_len = media.probe(intro).duration if intro else 0.0
    srt = folder / "subtitles.srt"
    srt.write_text(srt_for_ranges(ec.sentences, [(c["start"], c["end"]) for c in clips], initial_offset=intro_len),
                   encoding="utf-8")
    _record(ec, srt, "subtitles")
    thumb = media.make_thumbnail(out, folder / "thumbnail.jpg", at=intro_len + 1.0, width=1280)
    _record(ec, thumb, "thumbnail")
    parts = []
    for i, c in enumerate(clips, 1):
        parts.append(f"[{i}] {c['title']} ({format_timestamp(c['start'])} - {format_timestamp(c['end'])})\n"
                     f"{text_between(ec.sentences, c['start'], c['end'])}\n")
    (folder / "transcript.txt").write_text("\n".join(parts), encoding="utf-8")
    _record(ec, folder / "transcript.txt", "transcript")
    (folder / "youtube_title.txt").write_text(
        (clips[0].get("youtube_title_ht") or clips[0]["title"]) + "\n", encoding="utf-8")
    _record(ec, folder / "youtube_title.txt", "title")
    (folder / "intro_ht.txt").write_text("\n".join(c.get("intro_ht", "") for c in clips if c.get("intro_ht")) + "\n",
                                         encoding="utf-8")
    _record(ec, folder / "intro_ht.txt", "intro")
    (folder / "credits.txt").write_text(credits_text(ec.video, clips), encoding="utf-8")
    _record(ec, folder / "credits.txt", "credits")
    meta = {"kind": "combined", "clips": [{k: c.get(k) for k in ("id", "title", "start", "end", "importance",
                                                                  "verification_status")} for c in clips],
            "duration": round(media.probe(out).duration, 3),
            "source": {k: ec.video.get(k) for k in ("title", "source_url", "uploader", "publication_date",
                                                    "source_attribution", "permission_status")},
            "exported_at": datetime.now(timezone.utc).isoformat()}
    (folder / "metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    _record(ec, folder / "metadata.json", "metadata")
    return out


def make_zip(work: Path, zip_path: Path) -> Path:
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_STORED) as z:
        for p in sorted(work.rglob("*")):
            if p.is_file() and "_pieces" not in p.parts and p != zip_path:
                z.write(p, p.relative_to(work))
    return zip_path


def clip_to_dict(c: Clip) -> dict:
    return {k: getattr(c, k) for k in ("id", "title", "start", "end", "transcript_text", "summary_ht", "importance",
                                       "reason", "category", "speakers", "youtube_title_ht", "intro_ht",
                                       "verification_status", "verification_notes", "source_attribution",
                                       "context_warning")}


def export_root() -> Path:
    s = load_settings()
    root = Path(s.export_dir).expanduser() if s.export_dir else env.exports_dir
    root.mkdir(parents=True, exist_ok=True)
    return root


@register("export")
def export_job(ctx: JobContext, params: dict) -> dict:
    export_id = params["export_id"]
    with session_scope() as s:
        ex = s.get(Export, export_id)
        if ex is None:
            raise RuntimeError("export record missing")
        if not ex.approved_by_user:
            raise RuntimeError("Export was not approved by the user.")
        v = s.get(Video, ex.video_id)
        clips_by_id = {c.id: c for c in s.query(Clip).filter(Clip.id.in_(ex.clip_ids))}
        missing = [cid for cid in ex.clip_ids if cid not in clips_by_id]
        if missing:
            raise RuntimeError(f"clips no longer exist: {missing}")
        clips = [clip_to_dict(clips_by_id[cid]) for cid in ex.clip_ids]
        tr = s.query(Transcript).filter_by(video_id=ex.video_id).one_or_none()
        sentences = list(tr.sentences) if tr else []
        video = {k: getattr(v, k) for k in ("title", "source_url", "original_filename", "uploader", "publication_date",
                                            "source_attribution", "permission_status", "permission_notes")}
        src = Path(v.file_path)
        kind = ex.kind
        opts = ExportOptions.from_dict(ex.options or {})
        ex.status = "running"
        work = export_root() / f"export_{export_id}_{slugify(v.title, 30)}"
        ex.output_dir = str(work)
    if work.exists():
        shutil.rmtree(work)
    work.mkdir(parents=True)
    ctx.progress(0.02, "Reading source media", force=True)
    pr = media.probe(src)
    for c in clips:
        if not (0 <= c["start"] < c["end"] <= pr.duration + 0.05):
            raise RuntimeError(f"clip '{c['title']}' has invalid bounds {c['start']}-{c['end']} "
                               f"for a {pr.duration:.2f}s video")
        c["end"] = min(c["end"], pr.duration)
    ec = ExportContext(src=src, probe=pr, target=target_for(opts.preset, pr, opts.video_bitrate_mbps), opts=opts,
                       sentences=sentences, video=video, work=work)
    try:
        if kind == "combined":
            export_combined(ec, clips, ctx, ctx.sub(0.05, 0.92, f"Rendering combined video ({len(clips)} clips)"))
        else:
            for i, c in enumerate(clips):
                ctx.check_cancel()
                a = 0.05 + 0.87 * i / len(clips)
                b = 0.05 + 0.87 * (i + 1) / len(clips)
                export_clip_package(ec, c, i + 1, ctx, ctx.sub(a, b, f"Rendering clip {i + 1} of {len(clips)}"))
        ctx.progress(0.94, "Creating ZIP package", force=True)
        zip_path = make_zip(work, work / f"{work.name}.zip")
    except media.Cancelled:
        with session_scope() as s:
            s.get(Export, export_id).status = "cancelled"
        raise
    except Exception:
        with session_scope() as s:
            s.get(Export, export_id).status = "failed"
        raise
    finally:
        shutil.rmtree(work / "_pieces", ignore_errors=True)
    with session_scope() as s:
        ex = s.get(Export, export_id)
        ex.status = "completed"
        ex.files = ec.files
        ex.zip_path = str(zip_path)
    return {"files": len(ec.files), "zip": str(zip_path)}
