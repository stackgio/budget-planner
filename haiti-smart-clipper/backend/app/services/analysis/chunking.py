"""Turn transcript sentences into model-readable lines and overlapping chunks."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from ..timeutil import format_short


def sentence_line(s: dict[str, Any]) -> str:
    flags = []
    if s.get("speaker"):
        flags.append(f"spk={s['speaker']}")
    if s.get("low_confidence"):
        flags.append("low-conf")
    if s.get("language") and s["language"] != "ht":
        flags.append(f"lang={s['language']}")
    meta = (" " + " ".join(flags)) if flags else ""
    return f"[S{s['id']} {format_short(s['start'])}-{format_short(s['end'])}{meta}] {s['text']}"


@dataclass
class Chunk:
    index: int
    first_id: int
    last_id: int
    text: str


def make_chunks(sentences: list[dict[str, Any]], max_chars: int, overlap_chars: int) -> list[Chunk]:
    """Greedy chunks of whole sentences with ``overlap_chars`` of trailing context repeated
    at the start of the next chunk, so moments spanning a boundary are seen whole once."""
    lines = [sentence_line(s) for s in sentences]
    chunks: list[Chunk] = []
    i = 0
    n = len(lines)
    while i < n:
        size = 0
        j = i
        while j < n and (size + len(lines[j]) + 1 <= max_chars or j == i):
            size += len(lines[j]) + 1
            j += 1
        chunks.append(Chunk(len(chunks), sentences[i]["id"], sentences[j - 1]["id"], "\n".join(lines[i:j])))
        if j >= n:
            break
        # Step back to create overlap, but always make progress.
        back = 0
        k = j
        while k - 1 > i and back + len(lines[k - 1]) + 1 <= overlap_chars:
            back += len(lines[k - 1]) + 1
            k -= 1
        i = max(k, i + 1)
    return chunks


def context_window(sentences: list[dict[str, Any]], first_id: int, last_id: int, pad: int) -> tuple[int, int, str]:
    lo = max(0, first_id - pad)
    hi = min(len(sentences) - 1, last_id + pad)
    return lo, hi, "\n".join(sentence_line(sentences[k]) for k in range(lo, hi + 1))
