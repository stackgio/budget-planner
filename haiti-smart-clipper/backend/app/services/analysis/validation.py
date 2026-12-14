"""Deterministic validation of AI clip proposals.

Everything the model proposes is re-checked here:
* sentence IDs must exist (and lie within the context the model was shown) — timestamps are
  always taken from the Whisper transcript, never from the model;
* clip edges are snapped to sentence boundaries, so nobody is cut off mid-sentence;
* minimum duration is reached by adding neighbouring whole sentences;
* an optional maximum is enforced by dropping whole trailing sentences only;
* everything is clamped to the real media duration;
* overlapping duplicates are removed or merged; results are ranked by importance.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Optional

LEAD_IN = 0.3
TAIL_OUT = 0.5


class ClipValidationError(ValueError):
    pass


def clamp_int(value: Any, lo: int, hi: int, default: int) -> int:
    try:
        v = int(value)
    except (TypeError, ValueError):
        return default
    return max(lo, min(hi, v))


@dataclass
class ProposedClip:
    start_sentence: int
    end_sentence: int
    importance: int = 0
    meta: dict[str, Any] = field(default_factory=dict)
    start: float = 0.0
    end: float = 0.0
    warnings: list[str] = field(default_factory=list)

    @property
    def duration(self) -> float:
        return self.end - self.start


def validate_ids(start_id: int, end_id: int, n_sentences: int, *, allowed: Optional[tuple[int, int]] = None
                 ) -> tuple[int, int]:
    """Return a valid (start, end) sentence-id pair or raise ClipValidationError."""
    if n_sentences <= 0:
        raise ClipValidationError("transcript has no sentences")
    try:
        a, b = int(start_id), int(end_id)
    except (TypeError, ValueError) as e:
        raise ClipValidationError(f"non-integer sentence ids: {start_id!r}, {end_id!r}") from e
    if a > b:
        a, b = b, a
    if a < 0 or b >= n_sentences:
        raise ClipValidationError(f"sentence ids S{a}-S{b} are outside the transcript (0-{n_sentences - 1})")
    if allowed is not None:
        lo, hi = allowed
        if a < lo or b > hi:
            raise ClipValidationError(f"sentence ids S{a}-S{b} are outside the context the model was shown")
    return a, b


def ids_to_times(sentences: list[dict[str, Any]], a: int, b: int, duration: float) -> tuple[float, float]:
    """Map sentence ids to times, with a small lead-in/out that never overlaps neighbouring speech."""
    start = float(sentences[a]["start"])
    end = float(sentences[b]["end"])
    prev_end = float(sentences[a - 1]["end"]) if a > 0 else 0.0
    next_start = float(sentences[b + 1]["start"]) if b + 1 < len(sentences) else duration
    start = max(prev_end, start - LEAD_IN, 0.0)
    end = min(next_start, end + TAIL_OUT, duration)
    if end <= start:
        end = min(duration, float(sentences[b]["end"]))
    return round(start, 3), round(end, 3)


def enforce_durations(clip: ProposedClip, sentences: list[dict[str, Any]], duration: float,
                      min_seconds: float, max_seconds: Optional[float]) -> ProposedClip:
    a, b = clip.start_sentence, clip.end_sentence
    n = len(sentences)
    # Extend to the minimum with whole neighbouring sentences (prefer continuing forward).
    while min_seconds and (sentences[b]["end"] - sentences[a]["start"]) < min_seconds:
        grew = False
        if b + 1 < n:
            b += 1
            grew = True
        if (sentences[b]["end"] - sentences[a]["start"]) < min_seconds and a > 0:
            a -= 1
            grew = True
        if not grew:
            clip.warnings.append("Shorter than the minimum duration: the recording has no more speech around it.")
            break
    # Enforce an optional maximum by dropping whole trailing sentences.
    if max_seconds:
        trimmed = False
        while b > a and (sentences[b]["end"] - sentences[a]["start"]) > max_seconds:
            b -= 1
            trimmed = True
        if trimmed:
            clip.warnings.append("Trimmed at a sentence boundary to respect the maximum clip duration; "
                                 "the statement may continue after the clip.")
    clip.start_sentence, clip.end_sentence = a, b
    clip.start, clip.end = ids_to_times(sentences, a, b, duration)
    return clip


def overlap(a: ProposedClip, b: ProposedClip) -> float:
    return max(0.0, min(a.end, b.end) - max(a.start, b.start))


def dedupe_and_merge(clips: list[ProposedClip], sentences: list[dict[str, Any]], duration: float,
                     max_seconds: Optional[float]) -> list[ProposedClip]:
    """Highest importance first: drop near-duplicates, merge partial overlaps into one clip."""
    kept: list[ProposedClip] = []
    for c in sorted(clips, key=lambda x: -x.importance):
        merged = False
        for k in kept:
            ov = overlap(c, k)
            if ov <= 0:
                continue
            shorter = min(c.duration, k.duration) or 1e-6
            if ov / shorter >= 0.6:
                merged = True  # duplicate: covered by a more important clip
                break
            a = min(k.start_sentence, c.start_sentence)
            b = max(k.end_sentence, c.end_sentence)
            span = sentences[b]["end"] - sentences[a]["start"]
            if max_seconds is None or span <= max_seconds:
                k.start_sentence, k.end_sentence = a, b
                k.start, k.end = ids_to_times(sentences, a, b, duration)
                k.meta.setdefault("merged_from", []).append(c.meta.get("title", ""))
                merged = True
                break
        if not merged:
            kept.append(c)
    return kept


def finalize(clips: list[ProposedClip], sentences: list[dict[str, Any]], duration: float, *,
             min_seconds: float, max_seconds: Optional[float]) -> list[ProposedClip]:
    if duration <= 0:
        raise ClipValidationError("media duration is unknown")
    out = []
    for c in clips:
        c.importance = clamp_int(c.importance, 0, 100, 0)
        enforce_durations(c, sentences, duration, min_seconds, max_seconds)
        if c.end <= c.start or c.start < 0 or c.end > duration + 1e-6:
            continue
        out.append(c)
    out = dedupe_and_merge(out, sentences, duration, max_seconds)
    out.sort(key=lambda x: (-x.importance, x.start))
    return out


def validate_manual_range(start: float, end: float, duration: float) -> tuple[float, float]:
    """Validate user-entered clip bounds against the media duration."""
    if start is None or end is None:
        raise ClipValidationError("start and end are required")
    if start < 0:
        raise ClipValidationError("start cannot be negative")
    if end > duration + 0.05:
        raise ClipValidationError(f"end ({end:.2f}s) is past the end of the video ({duration:.2f}s)")
    end = min(end, duration)
    if end - start < 0.1:
        raise ClipValidationError("clip must be at least 0.1 s long and end after it starts")
    return round(start, 3), round(end, 3)
