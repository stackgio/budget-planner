"""FFmpeg / FFprobe helpers: probing, thumbnails, waveform peaks, audio extraction,
browser preview proxies and a cancellable ffmpeg runner with progress reporting."""

from __future__ import annotations

import hashlib
import json
import re
import shutil
import subprocess
import threading
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Optional, Sequence

import numpy as np

from ..config import env

SUPPORTED_UPLOAD_EXTS = {".mp4", ".mov", ".mkv", ".webm", ".m4v"}
BROWSER_VIDEO_CODECS = {"h264", "vp8", "vp9", "av1"}
BROWSER_AUDIO_CODECS = {"aac", "mp3", "opus", "vorbis"}
BROWSER_CONTAINERS = {".mp4", ".m4v", ".webm"}


class MediaError(RuntimeError):
    pass


class Cancelled(RuntimeError):
    pass


def check_binaries() -> dict[str, Optional[str]]:
    return {"ffmpeg": shutil.which(env.ffmpeg_bin), "ffprobe": shutil.which(env.ffprobe_bin)}


def sha256_file(path: Path, chunk: int = 8 * 1024 * 1024) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            b = f.read(chunk)
            if not b:
                break
            h.update(b)
    return h.hexdigest()


@dataclass
class ProbeResult:
    duration: float
    width: Optional[int]
    height: Optional[int]
    fps: Optional[float]
    video_codec: Optional[str]
    audio_codec: Optional[str]
    has_video: bool
    has_audio: bool
    format_name: str
    bit_rate: Optional[int]
    raw: dict

    def to_dict(self) -> dict:
        d = self.__dict__.copy()
        d.pop("raw")
        return d


def _parse_rate(rate: Optional[str]) -> Optional[float]:
    if not rate or rate in ("0/0", "0"):
        return None
    try:
        if "/" in rate:
            n, d = rate.split("/")
            return round(float(n) / float(d), 3) if float(d) else None
        return float(rate)
    except (ValueError, ZeroDivisionError):
        return None


def probe(path: Path | str) -> ProbeResult:
    cmd = [
        env.ffprobe_bin, "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", str(path),
    ]
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    except FileNotFoundError as e:
        raise MediaError("ffprobe is not installed or not on PATH") from e
    if out.returncode != 0:
        raise MediaError(f"ffprobe could not read this file: {out.stderr.strip()[:500] or 'unknown error'}")
    data = json.loads(out.stdout or "{}")
    streams = data.get("streams", [])
    fmt = data.get("format", {})
    v = next((s for s in streams if s.get("codec_type") == "video" and not s.get("disposition", {}).get("attached_pic")), None)
    a = next((s for s in streams if s.get("codec_type") == "audio"), None)
    duration = None
    for candidate in (fmt.get("duration"), (v or {}).get("duration"), (a or {}).get("duration")):
        try:
            if candidate is not None and float(candidate) > 0:
                duration = float(candidate)
                break
        except ValueError:
            continue
    if duration is None:
        raise MediaError("Could not determine media duration (file may be corrupt or still downloading)")
    if v is None and a is None:
        raise MediaError("File contains no audio or video streams")
    width = height = None
    if v:
        width, height = v.get("width"), v.get("height")
        rot = 0
        for sd in v.get("side_data_list", []) or []:
            if "rotation" in sd:
                rot = int(sd["rotation"])
        rot = int((v.get("tags") or {}).get("rotate", rot) or 0)
        if abs(rot) % 180 == 90 and width and height:
            width, height = height, width
    return ProbeResult(
        duration=duration,
        width=width,
        height=height,
        fps=_parse_rate((v or {}).get("avg_frame_rate")) or _parse_rate((v or {}).get("r_frame_rate")),
        video_codec=(v or {}).get("codec_name"),
        audio_codec=(a or {}).get("codec_name"),
        has_video=v is not None,
        has_audio=a is not None,
        format_name=fmt.get("format_name", ""),
        bit_rate=int(fmt["bit_rate"]) if fmt.get("bit_rate", "").isdigit() else None,
        raw=data,
    )


def needs_browser_proxy(path: Path, p: ProbeResult) -> bool:
    if path.suffix.lower() not in BROWSER_CONTAINERS:
        return True
    if p.has_video and p.video_codec not in BROWSER_VIDEO_CODECS:
        return True
    if p.has_audio and p.audio_codec not in BROWSER_AUDIO_CODECS:
        return True
    return False


# --------------------------------------------------------------------------- ffmpeg runner

_TIME_RE = re.compile(r"out_time_(?:us|ms)=(\d+)")


def run_ffmpeg(
    args: Sequence[str],
    *,
    duration: Optional[float] = None,
    on_progress: Optional[Callable[[float], None]] = None,
    should_cancel: Optional[Callable[[], bool]] = None,
    timeout: Optional[float] = None,
) -> None:
    """Run ffmpeg with ``-progress pipe:1`` so we can report progress and cancel.

    ``args`` must not include the ffmpeg binary itself. Raises MediaError on failure
    and Cancelled if ``should_cancel`` returns True while running.
    """
    cmd = [env.ffmpeg_bin, "-hide_banner", "-nostdin", "-y", "-progress", "pipe:1", "-nostats", *args]
    try:
        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, bufsize=1)
    except FileNotFoundError as e:
        raise MediaError("ffmpeg is not installed or not on PATH") from e

    stderr_lines: list[str] = []

    def _drain_err():
        assert proc.stderr is not None
        for line in proc.stderr:
            stderr_lines.append(line)
            if len(stderr_lines) > 400:
                del stderr_lines[:200]

    t = threading.Thread(target=_drain_err, daemon=True)
    t.start()
    cancelled = False
    assert proc.stdout is not None
    for line in proc.stdout:
        if should_cancel and should_cancel():
            cancelled = True
            proc.kill()
            break
        m = _TIME_RE.search(line)
        if m and duration and on_progress:
            # ffmpeg's "out_time_ms" is actually microseconds too.
            secs = int(m.group(1)) / 1_000_000
            on_progress(max(0.0, min(1.0, secs / duration)))
    try:
        proc.wait(timeout=timeout)
    except subprocess.TimeoutExpired:
        proc.kill()
        raise MediaError("ffmpeg timed out")
    t.join(timeout=5)
    if cancelled:
        raise Cancelled("cancelled")
    if proc.returncode != 0:
        tail = "".join(stderr_lines[-15:]).strip()
        raise MediaError(f"ffmpeg failed (exit {proc.returncode}): {tail[-1500:]}")
    if on_progress:
        on_progress(1.0)


def make_thumbnail(src: Path, dst: Path, at: float, width: int = 640) -> Path:
    dst.parent.mkdir(parents=True, exist_ok=True)
    run_ffmpeg([
        "-ss", f"{max(0.0, at):.3f}", "-i", str(src), "-frames:v", "1",
        "-vf", f"scale={width}:-2", "-q:v", "3", str(dst),
    ], timeout=120)
    if not dst.exists():
        raise MediaError("thumbnail was not produced")
    return dst


def extract_audio_wav(src: Path, dst: Path, *, duration: Optional[float] = None,
                      on_progress=None, should_cancel=None) -> Path:
    """Extract 16 kHz mono PCM WAV (what Whisper expects)."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    run_ffmpeg([
        "-i", str(src), "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(dst),
    ], duration=duration, on_progress=on_progress, should_cancel=should_cancel)
    return dst


def waveform_peaks(src: Path, *, buckets: int = 2000, duration: Optional[float] = None) -> list[float]:
    """Compute normalized peak amplitudes (0..1) across the file, for the UI waveform.

    Decodes at 8 kHz mono and streams the PCM so multi-hour files do not exhaust memory.
    """
    if not duration or duration <= 0:
        duration = probe(src).duration
    sr = 8000
    total = int(duration * sr) + 1
    per_bucket = max(1, total // buckets)
    cmd = [env.ffmpeg_bin, "-v", "error", "-nostdin", "-i", str(src), "-vn", "-ac", "1",
           "-ar", str(sr), "-f", "s16le", "-"]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    assert proc.stdout is not None
    peaks: list[float] = []
    leftover = np.zeros(0, dtype=np.int16)
    read_size = per_bucket * 2 * 64
    while True:
        chunk = proc.stdout.read(read_size)
        if not chunk:
            break
        if len(chunk) % 2:
            chunk = chunk[:-1]
        arr = np.concatenate([leftover, np.frombuffer(chunk, dtype=np.int16)])
        n_full = len(arr) // per_bucket
        if n_full:
            block = np.abs(arr[: n_full * per_bucket].astype(np.int32)).reshape(n_full, per_bucket)
            peaks.extend((block.max(axis=1) / 32768.0).tolist())
        leftover = arr[n_full * per_bucket:]
    if len(leftover):
        peaks.append(float(np.abs(leftover.astype(np.int32)).max() / 32768.0))
    proc.wait()
    if not peaks:
        return []
    # Normalize against the 95th percentile so a single click/encoder spike does not flatten the display.
    mx = float(np.percentile(peaks, 95)) or max(peaks) or 1.0
    return [round(min(1.0, p / mx), 3) for p in peaks]


def make_preview_proxy(src: Path, dst: Path, *, duration: float, has_audio: bool,
                       on_progress=None, should_cancel=None) -> Path:
    """Browser-friendly 720p H.264/AAC proxy for preview (never used for export)."""
    args = ["-i", str(src), "-map", "0:v:0?", "-map", "0:a:0?",
            "-vf", "scale='min(1280,iw)':-2", "-c:v", "libx264", "-preset", "veryfast", "-crf", "26",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart"]
    args += ["-c:a", "aac", "-b:a", "128k", "-ac", "2"] if has_audio else ["-an"]
    args.append(str(dst))
    run_ffmpeg(args, duration=duration, on_progress=on_progress, should_cancel=should_cancel)
    return dst


def detect_silences(src: Path, *, noise_db: float = -35.0, min_len: float = 3.0) -> list[tuple[float, float]]:
    """Return silent intervals using ffmpeg's silencedetect filter."""
    cmd = [env.ffmpeg_bin, "-hide_banner", "-nostdin", "-i", str(src), "-vn",
           "-af", f"silencedetect=noise={noise_db}dB:d={min_len}", "-f", "null", "-"]
    out = subprocess.run(cmd, capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out.stderr)]
    res = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else None
        if e is not None:
            res.append((s, e))
    return res
