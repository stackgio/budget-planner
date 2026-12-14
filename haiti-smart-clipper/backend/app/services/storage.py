"""Local media storage layout, usage accounting, limits and temp cleanup."""

from __future__ import annotations

import os
import shutil
import time
from pathlib import Path

from ..config import env


class StorageLimitError(RuntimeError):
    pass


def video_dir(video_id: int) -> Path:
    d = env.media_dir / str(video_id)
    d.mkdir(parents=True, exist_ok=True)
    return d


def dir_size(path: Path) -> int:
    total = 0
    if not path.exists():
        return 0
    for root, _, files in os.walk(path):
        for f in files:
            try:
                total += (Path(root) / f).stat().st_size
            except OSError:
                pass
    return total


def usage_bytes() -> int:
    return sum(dir_size(d) for d in (env.media_dir, env.cache_dir, env.exports_dir, env.tmp_dir))


def ensure_capacity(max_storage_gb: float, incoming_bytes: int = 0) -> None:
    limit = max_storage_gb * 1024**3
    used = usage_bytes()
    if used + incoming_bytes > limit:
        raise StorageLimitError(
            f"Storage limit reached: {used / 1024**3:.1f} GB used of {max_storage_gb:.0f} GB. "
            "Delete old videos/exports or raise the limit in Settings."
        )
    free = shutil.disk_usage(env.data_dir).free
    if incoming_bytes and incoming_bytes > free:
        raise StorageLimitError("Not enough free disk space for this file.")


def tmp_path(name: str) -> Path:
    env.tmp_dir.mkdir(parents=True, exist_ok=True)
    return env.tmp_dir / name


def cleanup_tmp(max_age_hours: float = 6.0) -> int:
    """Delete temp files older than ``max_age_hours``. Returns number removed."""
    removed = 0
    if not env.tmp_dir.exists():
        return 0
    cutoff = time.time() - max_age_hours * 3600
    for p in env.tmp_dir.iterdir():
        try:
            if p.stat().st_mtime < cutoff:
                if p.is_dir():
                    shutil.rmtree(p, ignore_errors=True)
                else:
                    p.unlink(missing_ok=True)
                removed += 1
        except OSError:
            pass
    return removed


def remove_video_files(video_id: int) -> None:
    shutil.rmtree(env.media_dir / str(video_id), ignore_errors=True)
