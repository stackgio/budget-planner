"""Local (non-AI) detection of content that is usually not news.

Used by the heuristic analyzer and merged with the AI's skip_spans. These are
recommendations only; nothing is removed automatically.
"""

from __future__ import annotations

import re
from typing import Any

from ..transcript_utils import normalize_for_search

PATTERNS: dict[str, list[str]] = {
    "subscription_request": [
        r"\babone\b", r"\bsubscribe", r"\babonnez", r"\bpataje\b", r"\bpartagez", r"\bshare\b",
        r"\blike\b", r"\bklike\b", r"\bklike sou\b", r"\bkloch\b", r"\bcloche\b", r"\bnotifikasyon",
    ],
    "greeting": [
        r"\bbonjou\b", r"\bbonswa\b", r"\bbonsoir\b", r"\bbonjour\b", r"\bkouman nou ye\b",
        r"\bbyenveni\b", r"\bbienvenue\b", r"\bwelcome\b", r"\bmesi anpil\b", r"\bmerci beaucoup\b",
    ],
    "advertisement": [r"\bpiblisite\b", r"\bpublicite\b", r"\breklam\b", r"\bpwomosyon\b", r"\bsponsor",
                      r"\bpatwone\b", r"\bpatwonaj\b", r"\bkomèsyal\b"],
    "technical_interruption": [r"\bnou pa tande\b", r"\bon n'entend pas\b", r"\bkoneksyon\b.*\b(koupe|move|pa bon)",
                               r"\bmikwo\b", r"\bmicro\b", r"\bson an\b", r"\bpwoblem teknik"],
}

_COMPILED = {k: [re.compile(normalize_for_search(p)) for p in v] for k, v in PATTERNS.items()}


def classify_sentence(text: str) -> str | None:
    norm = normalize_for_search(text)
    for kind, pats in _COMPILED.items():
        if any(p.search(norm) for p in pats):
            return kind
    return None


def detect_skip_spans(sentences: list[dict[str, Any]], duration: float, *, min_gap: float = 4.0
                      ) -> list[dict[str, Any]]:
    spans: list[dict[str, Any]] = []
    # Silence / music / non-speech: long gaps between transcribed sentences.
    prev_end = 0.0
    for s in sentences:
        if s["start"] - prev_end >= min_gap:
            spans.append({"start": round(prev_end, 3), "end": round(s["start"], 3), "kind": "silence",
                          "reason": f"{s['start'] - prev_end:.0f} s without transcribed speech (silence, music or noise)",
                          "needed_for_context": False, "source": "local"})
        prev_end = max(prev_end, s["end"])
    if duration - prev_end >= min_gap:
        spans.append({"start": round(prev_end, 3), "end": round(duration, 3), "kind": "silence",
                      "reason": "No transcribed speech until the end", "needed_for_context": False, "source": "local"})
    # Keyword-based categories, grouping consecutive sentences of the same kind.
    run_kind, run = None, []
    for s in sentences + [None]:  # sentinel
        kind = classify_sentence(s["text"]) if s else None
        # Short sentences only: long sentences that mention "abone" are probably content.
        if s and kind and len(s["text"]) > 220:
            kind = None
        if kind and kind == run_kind:
            run.append(s)
            continue
        if run_kind and run:
            spans.append({"start": run[0]["start"], "end": run[-1]["end"], "kind": run_kind,
                          "reason": "Matched common phrases for this kind of content",
                          "needed_for_context": False, "source": "local",
                          "sentence_ids": [x["id"] for x in run]})
        run_kind, run = kind, ([s] if kind else [])
    # Repetition: identical sentence text said again.
    seen: dict[str, int] = {}
    for s in sentences:
        key = normalize_for_search(s["text"]).strip(" .!?")
        if len(key) > 40:
            if key in seen:
                spans.append({"start": s["start"], "end": s["end"], "kind": "repetition",
                              "reason": f"Repeats sentence S{seen[key]}", "needed_for_context": False,
                              "source": "local", "sentence_ids": [s["id"]]})
            else:
                seen[key] = s["id"]
    spans.sort(key=lambda x: x["start"])
    return spans
