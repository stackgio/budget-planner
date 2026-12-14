"""Test fixtures. All tests use real FFmpeg/FFprobe on real generated media files.

The data directory is redirected to a temporary folder *before* the app is imported.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

import pytest

_DATA = Path(tempfile.mkdtemp(prefix="hsc-test-"))
os.environ["HSC_DATA_DIR"] = str(_DATA)
os.environ["HSC_WORKER_THREADS"] = "2"
os.environ.pop("ANTHROPIC_API_KEY", None)
os.environ.pop("OPENAI_API_KEY", None)

from app.db import init_engine  # noqa: E402

init_engine()

from app.db import session_scope  # noqa: E402
from app.settings_store import save_settings  # noqa: E402

with session_scope() as _s:
    # Transcription is exercised explicitly in test_transcription.py; min clip 0 keeps short
    # synthetic clips unpadded.
    save_settings({"whisper_model": "small", "auto_transcribe": False, "min_clip_seconds": 0}, _s)

ROOT = Path(__file__).resolve().parents[2]
MEDIA = _DATA / "_fixtures"
MEDIA.mkdir(parents=True, exist_ok=True)


def ffmpeg(*args: str) -> None:
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args], check=True)


@pytest.fixture(scope="session")
def landscape_video() -> Path:
    """12 s, 1280x720, 25 fps, with a 440 Hz tone (H.264/AAC MP4)."""
    out = MEDIA / "landscape.mp4"
    if not out.exists():
        ffmpeg("-f", "lavfi", "-i", "testsrc2=size=1280x720:rate=25:duration=12",
               "-f", "lavfi", "-i", "sine=frequency=440:duration=12:sample_rate=44100",
               "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", str(out))
    return out


@pytest.fixture(scope="session")
def vertical_mkv() -> Path:
    """8 s, 720x1280 vertical video in MKV with Opus audio (needs a browser proxy)."""
    out = MEDIA / "vertical.mkv"
    if not out.exists():
        ffmpeg("-f", "lavfi", "-i", "testsrc=size=720x1280:rate=30:duration=8",
               "-f", "lavfi", "-i", "sine=frequency=660:duration=8",
               "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "libopus", str(out))
    return out


@pytest.fixture(scope="session")
def silent_video() -> Path:
    out = MEDIA / "silent.mp4"
    if not out.exists():
        ffmpeg("-f", "lavfi", "-i", "testsrc2=size=640x360:rate=30:duration=5",
               "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", str(out))
    return out


@pytest.fixture(scope="session")
def kreyol_video() -> Path:
    """Real Haitian Creole speech generated with espeak-ng (skips if espeak-ng is missing)."""
    if not shutil.which("espeak-ng"):
        pytest.skip("espeak-ng not installed")
    out = MEDIA / "kreyol.mp4"
    if not out.exists():
        subprocess.run([str(ROOT / "scripts" / "make_sample_video.sh"), str(out)], check=True,
                       capture_output=True)
    return out


@pytest.fixture(scope="session")
def client():
    from fastapi.testclient import TestClient

    from app.main import app

    with TestClient(app) as c:
        yield c


def wait_job(client, job_id: int, timeout: float = 300) -> dict:
    deadline = time.time() + timeout
    while time.time() < deadline:
        j = client.get(f"/api/jobs/{job_id}").json()
        if j["status"] in ("completed", "failed", "cancelled"):
            return j
        time.sleep(0.3)
    raise TimeoutError(f"job {job_id} did not finish: {j}")


def wait_video_jobs(client, video_id: int, timeout: float = 300) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        active = client.get(f"/api/jobs?video_id={video_id}&status=queued,running").json()
        if not active:
            return
        time.sleep(0.3)
    raise TimeoutError("video jobs did not finish")


@pytest.fixture
def make_sentences():
    def _make(spec: list[tuple[float, float, str]]) -> list[dict]:
        return [{"id": i, "start": a, "end": b, "text": t, "low_confidence": False, "language": "ht",
                 "speaker": None, "segment_ids": [i], "edited": False} for i, (a, b, t) in enumerate(spec)]
    return _make
