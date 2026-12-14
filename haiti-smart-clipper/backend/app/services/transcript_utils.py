"""Pure transcript processing: sentences from word timestamps, confidence flags, SRT, search."""

from __future__ import annotations

import re
import unicodedata
from typing import Any, Iterable

from .timeutil import format_srt_timestamp

SENTENCE_END = re.compile(r"[.!?…]+[\"'»”)]*$")
LOW_LOGPROB = -1.0
LOW_WORD_PROB = 0.45
LOW_WORD_RATIO = 0.35
HIGH_COMPRESSION = 2.4


def segment_is_low_confidence(seg: dict[str, Any]) -> bool:
    if seg.get("avg_logprob") is not None and seg["avg_logprob"] < LOW_LOGPROB:
        return True
    if seg.get("compression_ratio") is not None and seg["compression_ratio"] > HIGH_COMPRESSION:
        return True
    words = seg.get("words") or []
    if words:
        low = sum(1 for w in words if (w.get("probability") or 0) < LOW_WORD_PROB)
        if low / len(words) > LOW_WORD_RATIO:
            return True
    return False


def build_sentences(segments: list[dict[str, Any]], *, max_sentence_seconds: float = 30.0,
                    pause_split: float = 1.2, soft_max_seconds: float = 12.0) -> list[dict[str, Any]]:
    """Group word-level timestamps into sentences.

    A sentence ends at terminal punctuation, at a long pause, at a Whisper segment boundary
    once it is longer than ``soft_max_seconds`` (unpunctuated speech), or when it grows past
    ``max_sentence_seconds``. Segments without word timestamps
    become one sentence each. Every sentence keeps the source segment ids.
    """
    sentences: list[dict[str, Any]] = []
    cur: list[dict[str, Any]] = []
    cur_segs: set[int] = set()
    cur_lang: str | None = None
    cur_speaker: str | None = None

    def flush():
        nonlocal cur, cur_segs, cur_lang, cur_speaker
        if not cur:
            return
        text = "".join(w["word"] for w in cur).strip()
        text = re.sub(r"\s+", " ", text)
        if text:
            probs = [w.get("probability", 1.0) for w in cur]
            low_words = [w["word"].strip() for w in cur if w.get("probability", 1.0) < LOW_WORD_PROB]
            sentences.append({
                "id": len(sentences),
                "start": round(cur[0]["start"], 3),
                "end": round(cur[-1]["end"], 3),
                "text": text,
                "confidence": round(sum(probs) / len(probs), 3),
                "low_confidence": bool(len(low_words) / len(cur) > LOW_WORD_RATIO),
                "low_words": low_words[:20],
                "segment_ids": sorted(cur_segs),
                "language": cur_lang,
                "speaker": cur_speaker,
                "edited": False,
            })
        cur, cur_segs = [], set()

    for seg in segments:
        words = seg.get("words") or []
        seg_low = seg.get("low_confidence", False)
        if not words:
            flush()
            text = (seg.get("text") or "").strip()
            if text:
                sentences.append({
                    "id": len(sentences), "start": round(seg["start"], 3), "end": round(seg["end"], 3),
                    "text": text, "confidence": None, "low_confidence": seg_low, "low_words": [],
                    "segment_ids": [seg["id"]], "language": seg.get("language"),
                    "speaker": seg.get("speaker"), "edited": False,
                })
            continue
        for w in words:
            if cur:
                gap = w["start"] - cur[-1]["end"]
                too_long = w["end"] - cur[0]["start"] > max_sentence_seconds
                speaker_change = seg.get("speaker") and seg.get("speaker") != cur_speaker
                if gap > pause_split or too_long or speaker_change:
                    flush()
            if not cur:
                cur_lang = seg.get("language")
                cur_speaker = seg.get("speaker")
            cur.append(w)
            cur_segs.add(seg["id"])
            if SENTENCE_END.search(w["word"].strip()):
                flush()
        if cur and cur[-1]["end"] - cur[0]["start"] >= soft_max_seconds:
            flush()
    flush()
    # Mark sentences whose source segment was flagged as low confidence.
    seg_flags = {s["id"]: s.get("low_confidence", False) for s in segments}
    for s in sentences:
        if any(seg_flags.get(i) for i in s["segment_ids"]):
            s["low_confidence"] = True
    return sentences


def _wrap_lines(text: str, width: int = 42) -> str:
    words, lines, cur = text.split(), [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > width:
            lines.append(cur)
            cur = w
        else:
            cur = f"{cur} {w}".strip()
    if cur:
        lines.append(cur)
    return "\n".join(lines)


def subtitle_cues(sentences: Iterable[dict[str, Any]], *, max_chars: int = 84,
                  max_duration: float = 7.0) -> list[tuple[float, float, str]]:
    """Split sentences into readable cues (<= 2 lines of ~42 chars, <= 7 s)."""
    cues: list[tuple[float, float, str]] = []
    for s in sentences:
        text, start, end = s["text"].strip(), float(s["start"]), float(s["end"])
        if not text or end <= start:
            continue
        if len(text) <= max_chars and end - start <= max_duration:
            cues.append((start, end, text))
            continue
        words = text.split()
        n_parts = max(1, -(-len(text) // max_chars), int(-(-(end - start) // max_duration)))
        per = max(1, -(-len(words) // n_parts))
        chunks = [words[i:i + per] for i in range(0, len(words), per)]
        total_chars = sum(len(" ".join(c)) for c in chunks) or 1
        t = start
        for c in chunks:
            part = " ".join(c)
            dur = (end - start) * len(part) / total_chars
            cues.append((t, min(end, t + dur), part))
            t += dur
    return cues


def to_srt(sentences: Iterable[dict[str, Any]], *, offset: float = 0.0,
           clip_start: float | None = None, clip_end: float | None = None) -> str:
    """Render SRT. With clip bounds, cues are clipped to the range and shifted to start at 0."""
    out: list[str] = []
    idx = 1
    for start, end, text in subtitle_cues(sentences):
        if clip_start is not None and end <= clip_start:
            continue
        if clip_end is not None and start >= clip_end:
            continue
        if clip_start is not None:
            start = max(start, clip_start) - clip_start
            end = min(end, clip_end if clip_end is not None else end) - clip_start
        start += offset
        end += offset
        if end - start < 0.05:
            continue
        out.append(f"{idx}\n{format_srt_timestamp(start)} --> {format_srt_timestamp(end)}\n{_wrap_lines(text)}\n")
        idx += 1
    return "\n".join(out)


def strip_accents(text: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn")


def normalize_for_search(text: str) -> str:
    return strip_accents(text.lower())


def search_sentences(sentences: list[dict[str, Any]], query: str) -> list[dict[str, Any]]:
    """Accent- and case-insensitive search. All query terms must appear in the sentence."""
    terms = [normalize_for_search(t) for t in query.split() if t.strip()]
    if not terms:
        return []
    hits = []
    for s in sentences:
        norm = normalize_for_search(s["text"])
        if all(t in norm for t in terms):
            hits.append(s)
    return hits


def text_between(sentences: list[dict[str, Any]], start: float, end: float) -> str:
    """Transcript text for sentences overlapping [start, end] (by midpoint)."""
    parts = []
    for s in sentences:
        mid = (s["start"] + s["end"]) / 2
        if start - 0.05 <= mid <= end + 0.05:
            parts.append(s["text"])
    return " ".join(parts).strip()


def sentences_in_range(sentences: list[dict[str, Any]], start: float, end: float) -> list[dict[str, Any]]:
    return [s for s in sentences if s["end"] > start and s["start"] < end]
