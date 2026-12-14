"""Two-pass editorial analysis.

Pass 1 (discovery): every overlapping chunk is sent to the model, which returns candidate
moments (by sentence ID), skip spans and a chunk summary.
Global pass: chunk summaries are combined into one understanding of the whole story.
Pass 2 (refinement): candidates are reviewed with their surrounding transcript and the global
summary; bounds are refined, related candidates merged, duplicates dropped, metadata written in
Haitian Creole and clips ranked. Finally everything passes deterministic validation.
"""

from __future__ import annotations

import logging
from typing import Any, Optional

from sqlalchemy import delete

from ...db import session_scope
from ...models import Analysis, Clip, Transcript, Video
from ...settings_store import load_settings
from ..jobs import JobContext, register
from ..timeutil import format_short
from ..transcript_utils import search_sentences, text_between
from . import prompts
from .chunking import context_window, make_chunks
from .heuristic import analyze_heuristic
from .irrelevant import detect_skip_spans
from .providers import AIProviderError, AIResponseError, Provider, build_provider
from .schemas import DiscoveryOutput, GlobalOutput, RefinementOutput
from .validation import ClipValidationError, ProposedClip, clamp_int, finalize, validate_ids

log = logging.getLogger("hsc.analysis")

MODES = ("important", "let_speak", "topic", "breaking")
CONTEXT_PAD = 10          # sentences of context on each side in pass 2
REFINE_BATCH_CHARS = 40000


def _structured_with_retry(provider: Provider, user: str, schema, *, max_tokens: int = 16000):
    """One retry when the response fails validation (e.g. truncated or malformed output)."""
    try:
        return provider.structured(prompts.SYSTEM, user, schema, max_tokens=max_tokens)
    except AIResponseError as e:
        log.warning("invalid AI response, retrying once: %s", e)
        return provider.structured(prompts.SYSTEM, user, schema, max_tokens=max_tokens)


def run_discovery(provider: Provider, sentences: list[dict], *, mode: str, topic: Optional[str], title: str,
                  duration: float, chunk_chars: int, overlap_chars: int, ctx: Optional[JobContext] = None,
                  progress_span=(0.05, 0.55)) -> tuple[list[ProposedClip], list[dict], list[str]]:
    chunks = make_chunks(sentences, chunk_chars, overlap_chars)
    keyword_hits = None
    if mode == "topic" and topic:
        hits = search_sentences(sentences, topic)
        keyword_hits = ", ".join(f"S{h['id']}" for h in hits[:200]) or "none"
    candidates: list[ProposedClip] = []
    skip: list[dict] = []
    summaries: list[str] = []
    n = len(sentences)
    for i, ch in enumerate(chunks):
        if ctx:
            ctx.check_cancel()
            p0, p1 = progress_span
            ctx.progress(p0 + (p1 - p0) * i / max(1, len(chunks)),
                         f"Pass 1 — discovery: part {i + 1} of {len(chunks)}", force=True)
        out: DiscoveryOutput = _structured_with_retry(provider, prompts.discovery_prompt(
            ch.text, mode=mode, topic=topic, chunk_no=i + 1, chunk_total=len(chunks),
            duration_label=format_short(duration), title=title, keyword_hits=keyword_hits), DiscoveryOutput)
        summaries.append(out.chunk_summary)
        for c in out.candidates:
            try:
                a, b = validate_ids(c.start_sentence, c.end_sentence, n, allowed=(ch.first_id, ch.last_id))
            except ClipValidationError as e:
                log.info("dropping discovery candidate: %s", e)
                continue
            candidates.append(ProposedClip(a, b, clamp_int(c.importance, 0, 100, 0), meta={
                "title": c.title, "category": c.category, "reason": c.reason, "speakers": c.speakers,
                "verification_status": c.verification_status, "complete": c.is_complete_statement,
            }))
        for sp in out.skip_spans:
            try:
                a, b = validate_ids(sp.start_sentence, sp.end_sentence, n, allowed=(ch.first_id, ch.last_id))
            except ClipValidationError:
                continue
            skip.append({"start": sentences[a]["start"], "end": sentences[b]["end"], "kind": sp.kind,
                         "reason": sp.reason, "needed_for_context": sp.needed_for_context, "source": "ai",
                         "sentence_ids": list(range(a, b + 1))})
    # Overlapping chunks can yield the same candidate twice: remove exact duplicates.
    uniq: dict[tuple[int, int], ProposedClip] = {}
    for c in candidates:
        key = (c.start_sentence, c.end_sentence)
        if key not in uniq or uniq[key].importance < c.importance:
            uniq[key] = c
    return sorted(uniq.values(), key=lambda c: c.start_sentence), skip, summaries


def run_global(provider: Provider, summaries: list[str], *, title: str, duration: float, mode: str,
               topic: Optional[str]) -> GlobalOutput:
    return _structured_with_retry(provider, prompts.global_prompt(
        summaries, title=title, duration_label=format_short(duration), mode=mode, topic=topic), GlobalOutput)


def run_refinement(provider: Provider, candidates: list[ProposedClip], sentences: list[dict], *, mode: str,
                   topic: Optional[str], global_summary: str, title: str, duration: float, settings,
                   ctx: Optional[JobContext] = None, progress_span=(0.6, 0.92)) -> list[ProposedClip]:
    n = len(sentences)
    # Build candidate blocks with context windows, batched by size.
    blocks: list[tuple[int, str, tuple[int, int]]] = []
    for idx, c in enumerate(candidates):
        lo, hi, ctx_text = context_window(sentences, c.start_sentence, c.end_sentence, CONTEXT_PAD)
        block = (f"<candidate id=\"C{idx}\" proposed=\"S{c.start_sentence}-S{c.end_sentence}\" "
                 f"importance=\"{c.importance}\" category=\"{c.meta.get('category')}\">\n"
                 f"Working title: {c.meta.get('title')}\nWhy: {c.meta.get('reason')}\n"
                 f"<context sentences=\"S{lo}-S{hi}\">\n{ctx_text}\n</context>\n</candidate>")
        blocks.append((idx, block, (lo, hi)))
    batches: list[list[tuple[int, str, tuple[int, int]]]] = []
    cur, size = [], 0
    for b in blocks:
        if cur and size + len(b[1]) > REFINE_BATCH_CHARS:
            batches.append(cur)
            cur, size = [], 0
        cur.append(b)
        size += len(b[1])
    if cur:
        batches.append(cur)

    max_note = f"maximum {settings.max_clip_seconds:.0f} s" if settings.max_clip_seconds else "no maximum length"
    settings_note = (f"minimum clip length {settings.min_clip_seconds:.0f} s, {max_note}; "
                     f"about {settings.num_clips} clips are wanted overall, ranked by editorial importance.")
    refined: list[ProposedClip] = []
    for bi, batch in enumerate(batches):
        if ctx:
            ctx.check_cancel()
            p0, p1 = progress_span
            ctx.progress(p0 + (p1 - p0) * bi / max(1, len(batches)),
                         f"Pass 2 — editorial refinement: batch {bi + 1} of {len(batches)}", force=True)
        allowed_lo = min(b[2][0] for b in batch)
        allowed_hi = max(b[2][1] for b in batch)
        windows = {b[0]: b[2] for b in batch}
        out: RefinementOutput = _structured_with_retry(provider, prompts.refinement_prompt(
            mode=mode, topic=topic, global_summary=global_summary, title=title,
            duration_label=format_short(duration), candidates_block="\n\n".join(b[1] for b in batch),
            settings_note=settings_note), RefinementOutput, max_tokens=16000)
        for rc in out.clips:
            if not rc.keep:
                continue
            # The refined range must lie inside the context windows of the candidates it covers.
            ids = [i for i in rc.candidate_ids if i in windows] or list(windows)
            lo = min(windows[i][0] for i in ids)
            hi = max(windows[i][1] for i in ids)
            try:
                a, b = validate_ids(rc.start_sentence, rc.end_sentence, n, allowed=(lo, hi))
            except ClipValidationError as e:
                log.info("refined clip outside context (%s); falling back to discovery bounds", e)
                src = [candidates[i] for i in ids if 0 <= i < len(candidates)]
                if not src:
                    continue
                a = min(c.start_sentence for c in src)
                b = max(c.end_sentence for c in src)
                if not (allowed_lo <= a <= b <= allowed_hi):
                    continue
            refined.append(ProposedClip(a, b, clamp_int(rc.importance, 0, 100, 0), meta={
                "title": rc.title, "summary_ht": rc.summary_ht, "reason": rc.reason, "category": rc.category,
                "speakers": rc.speakers, "youtube_title_ht": rc.youtube_title_ht[:300], "intro_ht": rc.intro_ht,
                "verification_status": rc.verification_status, "verification_notes": rc.verification_notes,
                "context_warning": rc.context_warning,
            }))
    return refined


def analyze_transcript(sentences: list[dict], *, duration: float, title: str, mode: str, topic: Optional[str],
                       settings, provider: Optional[Provider], ctx: Optional[JobContext] = None) -> dict[str, Any]:
    """Full analysis. Returns {"clips": [ProposedClip], "skip_segments", "global_summary", "stats", ...}."""
    if mode not in MODES:
        raise ValueError(f"unknown mode {mode}")
    if mode == "topic" and not (topic or "").strip():
        raise ValueError("Topic Search needs a person, event, subject or keyword")
    if not sentences:
        raise ValueError("The transcript is empty; nothing to analyze.")
    local_skip = detect_skip_spans(sentences, duration)
    stats: dict[str, Any] = {"sentences": len(sentences)}
    if provider is None:
        if ctx:
            ctx.progress(0.3, "No AI key configured — running local heuristic analysis", force=True)
        raw = analyze_heuristic(sentences, mode=mode, topic=topic, max_clips=settings.num_clips)
        global_summary = ("Analiz lokal san AI: pa gen rezime global. Konfigure yon kle API Claude oswa "
                          "OpenAI nan Paramèt pou yon analiz editoryal konplè.")
        skip = local_skip
        stats["provider"] = "heuristic"
        stats["candidates"] = len(raw)
    else:
        cands, ai_skip, summaries = run_discovery(
            provider, sentences, mode=mode, topic=topic, title=title, duration=duration,
            chunk_chars=settings.ai_chunk_chars, overlap_chars=settings.ai_chunk_overlap_chars, ctx=ctx)
        stats.update({"provider": provider.name, "model": provider.model, "chunks": len(summaries),
                      "candidates": len(cands)})
        if ctx:
            ctx.progress(0.56, "Global story analysis", force=True)
        if len(summaries) > 1:
            g = run_global(provider, summaries, title=title, duration=duration, mode=mode, topic=topic)
            global_summary = g.story_summary_ht
            if g.editorial_notes:
                global_summary += "\n\n" + g.editorial_notes
        else:
            global_summary = summaries[0] if summaries else ""
        raw = run_refinement(provider, cands, sentences, mode=mode, topic=topic, global_summary=global_summary,
                             title=title, duration=duration, settings=settings, ctx=ctx) if cands else []
        skip = ai_skip + [s for s in local_skip if s["kind"] in ("silence", "repetition")]
        stats["usage"] = getattr(provider, "usage", [])
    if ctx:
        ctx.progress(0.94, "Validating clip boundaries", force=True)
    final = finalize(raw, sentences, duration, min_seconds=settings.min_clip_seconds,
                     max_seconds=settings.max_clip_seconds)
    above = [c for c in final if c.importance >= settings.importance_threshold]
    stats["below_threshold"] = len(final) - len(above)
    if mode != "topic":
        above = above[: settings.num_clips]
    stats["clips"] = len(above)
    skip.sort(key=lambda s: s["start"])
    return {"clips": above, "skip_segments": skip, "global_summary": global_summary, "stats": stats}


@register("analyze")
def analyze_job(ctx: JobContext, params: dict) -> dict:
    video_id = params["video_id"]
    mode = params.get("mode", "important")
    topic = params.get("topic")
    settings = load_settings()
    overrides = {k: params[k] for k in ("num_clips", "min_clip_seconds", "max_clip_seconds", "importance_threshold")
                 if k in params}
    if overrides:
        settings = settings.model_copy(update=overrides)
    with session_scope() as s:
        v = s.get(Video, video_id)
        tr = s.query(Transcript).filter_by(video_id=video_id).one_or_none()
        if v is None or tr is None:
            raise RuntimeError("Transcribe the video before analyzing it.")
        v.status = "analyzing"
        sentences = list(tr.sentences)
        duration, title = v.duration or 0.0, v.title
        attribution = v.source_attribution or (v.uploader or "") or (v.source_url or v.original_filename or "")
    ctx.progress(0.02, "Preparing transcript", force=True)
    provider = build_provider(settings)
    try:
        result = analyze_transcript(sentences, duration=duration, title=title, mode=mode, topic=topic,
                                    settings=settings, provider=provider, ctx=ctx)
    except AIProviderError:
        raise
    ctx.check_cancel()
    with session_scope() as s:
        analysis = Analysis(video_id=video_id, mode=mode, topic=topic,
                            provider=result["stats"].get("provider", "heuristic"),
                            model=result["stats"].get("model"), global_summary=result["global_summary"],
                            skip_segments=result["skip_segments"], stats=result["stats"])
        s.add(analysis)
        s.flush()
        if params.get("replace", True):
            # Replace previous unselected recommendations; keep manual clips and selected ones.
            s.execute(delete(Clip).where(Clip.video_id == video_id, Clip.origin.in_(("ai", "heuristic")),
                                         Clip.selected.is_(False)))
        origin = "heuristic" if provider is None else "ai"
        for rank, c in enumerate(result["clips"]):
            m = c.meta
            warn = " ".join(filter(None, [m.get("context_warning", ""), *c.warnings]))
            s.add(Clip(
                video_id=video_id, analysis_id=analysis.id, origin=origin, title=m.get("title", "")[:500],
                start=c.start, end=c.end, transcript_text=text_between(sentences, c.start, c.end),
                summary_ht=m.get("summary_ht", ""), importance=c.importance, reason=m.get("reason", ""),
                category=m.get("category", "other"), speakers=m.get("speakers") or [],
                youtube_title_ht=m.get("youtube_title_ht", "") or m.get("title", ""),
                intro_ht=m.get("intro_ht", ""), verification_status=m.get("verification_status", "unverified"),
                verification_notes=m.get("verification_notes", ""), source_attribution=attribution,
                context_warning=warn, sort_order=rank,
            ))
        analysis_id = analysis.id
    return {"analysis_id": analysis_id, **{k: v for k, v in result["stats"].items() if k != "usage"}}
