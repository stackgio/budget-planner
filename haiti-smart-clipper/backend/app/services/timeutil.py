"""Timestamp parsing and formatting helpers."""

from __future__ import annotations

import math
import re

_TS_RE = re.compile(
    r"^\s*(?:(?P<h>\d+):)?(?P<m>\d{1,2}):(?P<s>\d{1,2})(?:[.,](?P<frac>\d{1,6}))?\s*$"
)


def parse_timestamp(value: str | float | int) -> float:
    """Parse ``HH:MM:SS.mmm``, ``MM:SS``, ``HH:MM:SS,mmm`` (SRT) or plain seconds.

    Raises ``ValueError`` for anything else (including negative values).
    """
    if isinstance(value, bool):
        raise ValueError("boolean is not a timestamp")
    if isinstance(value, (int, float)):
        if math.isnan(value) or math.isinf(value) or value < 0:
            raise ValueError(f"invalid timestamp: {value!r}")
        return float(value)
    text = str(value).strip()
    if not text:
        raise ValueError("empty timestamp")
    try:
        seconds = float(text)
    except ValueError:
        pass
    else:
        if seconds < 0 or math.isnan(seconds) or math.isinf(seconds):
            raise ValueError(f"invalid timestamp: {value!r}")
        return seconds
    m = _TS_RE.match(text)
    if not m:
        raise ValueError(f"invalid timestamp: {value!r}")
    h = int(m.group("h") or 0)
    mins = int(m.group("m"))
    secs = int(m.group("s"))
    if mins >= 60 or secs >= 60:
        raise ValueError(f"invalid timestamp: {value!r}")
    frac = m.group("frac")
    frac_val = int(frac) / (10 ** len(frac)) if frac else 0.0
    return h * 3600 + mins * 60 + secs + frac_val


def format_timestamp(seconds: float, *, millis: bool = True, sep: str = ".") -> str:
    """Format seconds as ``HH:MM:SS.mmm`` (or with ``sep=','`` for SRT)."""
    if seconds < 0:
        seconds = 0.0
    total_ms = int(round(seconds * 1000))
    h, rem = divmod(total_ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1000)
    base = f"{h:02d}:{m:02d}:{s:02d}"
    return f"{base}{sep}{ms:03d}" if millis else base


def format_srt_timestamp(seconds: float) -> str:
    return format_timestamp(seconds, sep=",")


def format_short(seconds: float) -> str:
    """Human-friendly ``M:SS`` / ``H:MM:SS``."""
    seconds = max(0, int(round(seconds)))
    h, rem = divmod(seconds, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"
