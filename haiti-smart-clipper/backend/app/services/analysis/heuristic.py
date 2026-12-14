"""Local fallback analyzer used when no AI provider key is configured.

It is deliberately transparent: it scores sentence groups with Kreyòl/French/English news
keywords, numbers, named entities and speech continuity. It cannot judge truth or write
summaries, so clips are labelled as heuristic, summaries are extractive (the speaker's own
words) and verification is always "unverified". Configure an AI provider for real editorial
analysis.
"""

from __future__ import annotations

import re
from typing import Any, Optional

from ..transcript_utils import normalize_for_search, search_sentences
from .irrelevant import classify_sentence
from .validation import ProposedClip

NEWS_TERMS = {
    "breaking_news": ["dènye nouvèl", "denye nouvel", "flash", "breaking", "ijan", "urgent", "dernière minute"],
    "announcement": ["anonse", "anons", "annonce", "deside", "decide", "lanse", "lance", "nou pral", "ap kòmanse"],
    "political_declaration": ["gouvènman", "gouvenman", "gouvernement", "prezidan", "president", "premye minis",
                              "minis", "ministre", "palman", "palement", "senatè", "depite", "eleksyon",
                              "élection", "konsèy", "conseil", "pati politik", "opozisyon"],
    "police_statement": ["lapolis", "polis", "police", "pnh", "arete", "arrêté", "ankèt", "enquête", "bandi",
                         "gang", "kidnaping", "kidnapping", "zam", "tire", "jistis", "tribunal", "jij"],
    "revelation": ["revele", "révélé", "dekouvri", "découvert", "verite", "vérité", "sekrè", "kòripsyon",
                   "corruption", "dokiman", "document"],
    "new_development": ["jodi a", "aujourd'hui", "yè", "hier", "kounye a", "maintenant", "nouvo", "nouveau"],
    "eyewitness_account": ["mwen te wè", "mwen wè", "j'ai vu", "temwen", "témoin", "nou te la"],
}

CATEGORY_TITLES_HT = {
    "breaking_news": "Dènye nouvèl",
    "announcement": "Anons enpòtan",
    "political_declaration": "Deklarasyon politik",
    "police_statement": "Lapolis ak sekirite",
    "revelation": "Revelasyon",
    "new_development": "Nouvo devlopman",
    "eyewitness_account": "Temwayaj",
    "statement": "Deklarasyon",
}

_NORMALIZED = {k: [normalize_for_search(t) for t in v] for k, v in NEWS_TERMS.items()}
_NUM = re.compile(r"\b\d[\d.,]*\b")
_CAP = re.compile(r"(?<![.!?]\s)\b[A-ZÀ-Ý][a-zà-ÿ]{2,}")


def score_sentence(s: dict[str, Any], mode: str, topic_terms: list[str]) -> tuple[float, Optional[str]]:
    norm = normalize_for_search(s["text"])
    score, best_cat, best_hits = 0.0, None, 0
    for cat, terms in _NORMALIZED.items():
        hits = sum(1 for t in terms if t in norm)
        if hits:
            weight = 1.5 if (mode == "breaking" and cat in ("breaking_news", "announcement", "new_development",
                                                             "revelation")) else 1.0
            score += hits * weight
            if hits > best_hits:
                best_cat, best_hits = cat, hits
    score += 0.4 * len(_NUM.findall(s["text"]))
    score += 0.2 * len(_CAP.findall(s["text"]))
    if topic_terms:
        score = (score * 0.3) + 4.0 * sum(1 for t in topic_terms if t in norm)
    if classify_sentence(s["text"]):
        score -= 3.0
    if s.get("low_confidence"):
        score *= 0.8
    return score, best_cat


def analyze_heuristic(sentences: list[dict[str, Any]], *, mode: str, topic: Optional[str],
                      max_clips: int) -> list[ProposedClip]:
    if not sentences:
        return []
    topic_terms = [normalize_for_search(t) for t in (topic or "").split() if len(t) > 1]
    scored = [score_sentence(s, mode, topic_terms) for s in sentences]

    # Group sentences into "passages": continuous speech split at pauses >= 2.5 s
    # (let_speak tolerates longer pauses to keep whole statements).
    pause = 6.0 if mode == "let_speak" else 2.5
    passages: list[tuple[int, int]] = []
    a = 0
    for i in range(1, len(sentences) + 1):
        if i == len(sentences) or sentences[i]["start"] - sentences[i - 1]["end"] >= pause:
            passages.append((a, i - 1))
            a = i

    candidates: list[ProposedClip] = []
    for a, b in passages:
        total = sum(scored[k][0] for k in range(a, b + 1))
        length = sentences[b]["end"] - sentences[a]["start"]
        if topic_terms and not any(any(t in normalize_for_search(sentences[k]["text"]) for t in topic_terms)
                                   for k in range(a, b + 1)):
            continue
        density = total / max(1, b - a + 1)
        if mode == "let_speak":
            value = total * 0.5 + length / 30.0
        else:
            value = density * 2 + total * 0.3
        cats = [scored[k][1] for k in range(a, b + 1) if scored[k][1]]
        cat = max(set(cats), key=cats.count) if cats else "statement"
        importance = int(max(5, min(95, 25 + value * 8)))
        if topic_terms:
            hits = search_sentences(sentences[a:b + 1], topic or "")
            importance = int(max(importance, min(95, 50 + 10 * len(hits))))
        excerpt = " ".join(sentences[k]["text"] for k in range(a, min(b + 1, a + 2)))[:400]
        candidates.append(ProposedClip(
            start_sentence=a, end_sentence=b, importance=importance,
            meta={
                "title": f"{CATEGORY_TITLES_HT.get(cat, 'Deklarasyon')}: {sentences[a]['text'][:60].rstrip()}…",
                "summary_ht": excerpt,
                "reason": f"Heuristic score {value:.1f}: news keywords, numbers and names in continuous speech "
                          f"({length:.0f} s). No AI provider configured — review carefully.",
                "category": cat,
                "speakers": sorted({sentences[k]["speaker"] for k in range(a, b + 1) if sentences[k].get("speaker")}),
                "youtube_title_ht": f"{CATEGORY_TITLES_HT.get(cat, 'Deklarasyon')} — {sentences[a]['text'][:70].rstrip()}",
                "intro_ht": f"Nan klip sa a: {excerpt[:200]}",
                "verification_status": "unverified",
                "verification_notes": "Pa gen verifikasyon otomatik: analiz lokal (san AI). Verifye tout enfòmasyon "
                                      "anvan ou pibliye.",
                "context_warning": "",
            },
        ))
    candidates.sort(key=lambda c: -c.importance)
    limit = len(candidates) if mode == "topic" else max_clips * 2
    return candidates[:limit]
