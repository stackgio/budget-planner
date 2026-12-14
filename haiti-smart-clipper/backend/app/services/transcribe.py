"""Faster-Whisper transcription.

* Haitian Creole first: the default ``auto_prefer_ht`` strategy runs language
  detection, and picks Haitian Creole whenever it is plausible (Whisper often
  mislabels Kreyòl as French). French/English are kept when clearly dominant.
  ``multilingual`` re-detects the language per segment for code-switching speech.
* No translation is ever performed (task="transcribe").
* Long recordings are transcribed in ~20 minute windows cut at quiet points, so
  multi-hour files never have to be decoded into memory at once.
* Results are cached by (file hash, model, language strategy, VAD).
"""

from __future__ import annotations

import hashlib
import json
import logging
import os
import threading
import wave
from pathlib import Path
from typing import Any, Optional

import numpy as np

from ..config import env
from ..db import session_scope
from ..models import Transcript, TranscriptCache, Video
from ..settings_store import load_settings
from .jobs import JobContext, register
from .media import extract_audio_wav
from .storage import tmp_path
from .transcript_utils import build_sentences, segment_is_low_confidence

log = logging.getLogger("hsc.transcribe")

# Hugging Face's Xet transfer protocol uses extra hosts; plain HTTPS downloads are simpler
# for locked-down networks and proxies.
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")

SR = 16000
WINDOW_SECONDS = 20 * 60
SEARCH_TAIL_SECONDS = 30

_models: dict[tuple, Any] = {}
_models_lock = threading.Lock()


def resolve_device(device: str, compute_type: str) -> tuple[str, str]:
    if device == "auto":
        try:
            import ctranslate2

            device = "cuda" if ctranslate2.get_cuda_device_count() > 0 else "cpu"
        except Exception:  # noqa: BLE001
            device = "cpu"
    if compute_type == "auto":
        compute_type = "float16" if device == "cuda" else "int8"
    return device, compute_type


def get_model(name: str, device: str, compute_type: str):
    from faster_whisper import WhisperModel

    key = (name, device, compute_type)
    with _models_lock:
        if key not in _models:
            log.info("loading whisper model %s on %s (%s)", name, device, compute_type)
            kwargs: dict[str, Any] = {"device": device, "compute_type": compute_type}
            if env.whisper_download_root:
                kwargs["download_root"] = str(env.whisper_download_root)
            _models[key] = WhisperModel(name, **kwargs)
        return _models[key]


def cache_key(sha256: str, model: str, language: str, vad: bool) -> str:
    return hashlib.sha256(f"{sha256}|{model}|{language}|{int(vad)}|v1".encode()).hexdigest()


def choose_language(probs: list[tuple[str, float]], strategy: str) -> tuple[Optional[str], dict]:
    """Decide which language to force, given detection probabilities.

    Returns (language or None for per-segment detection, details).
    """
    top = probs[0] if probs else ("ht", 0.0)
    detail = {"strategy": strategy, "detected": top[0], "detected_probability": round(top[1], 3),
              "candidates": [(lang, round(p, 3)) for lang, p in probs[:5]]}
    if strategy in ("ht", "fr", "en"):
        return strategy, detail
    if strategy == "multilingual":
        return None, detail
    if strategy == "auto":
        return top[0], detail
    # auto_prefer_ht
    p = dict(probs)
    ht = p.get("ht", 0.0)
    fr, en = p.get("fr", 0.0), p.get("en", 0.0)
    if top[0] == "ht" or ht >= 0.05:
        chosen = "ht"
    elif top[0] == "fr" and top[1] < 0.9:
        # Kreyòl is frequently mis-detected as French with moderate confidence.
        chosen = "ht"
    elif top[0] in ("fr", "en") and top[1] >= 0.9:
        chosen = top[0]
    elif fr + en < 0.3:
        chosen = "ht"
    else:
        chosen = top[0]
    detail["chosen_reason"] = "prefer Haitian Creole unless another language is clearly dominant"
    return chosen, detail


def _read_wav(path: Path) -> tuple[wave.Wave_read, int]:
    w = wave.open(str(path), "rb")
    assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2
    return w, w.getnframes()


def _quiet_cut(audio: np.ndarray, tail_seconds: int) -> int:
    """Index of the quietest 0.5 s within the last ``tail_seconds`` of ``audio``."""
    tail = int(tail_seconds * SR)
    if len(audio) <= tail:
        return len(audio)
    region = audio[-tail:]
    win = SR // 2
    n = len(region) // win
    if n < 2:
        return len(audio)
    energies = np.sqrt((region[: n * win].reshape(n, win) ** 2).mean(axis=1))
    best = int(np.argmin(energies))
    return len(audio) - tail + best * win + win // 2


def _segment_to_dict(seg, offset: float, language: Optional[str]) -> dict[str, Any]:
    words = []
    for w in seg.words or []:
        words.append({"start": round(w.start + offset, 3), "end": round(w.end + offset, 3),
                      "word": w.word, "probability": round(float(w.probability), 3)})
    d = {
        "start": round(seg.start + offset, 3),
        "end": round(seg.end + offset, 3),
        "text": seg.text.strip(),
        "avg_logprob": round(float(seg.avg_logprob), 3),
        "no_speech_prob": round(float(seg.no_speech_prob), 3),
        "compression_ratio": round(float(seg.compression_ratio), 3),
        "language": getattr(seg, "language", None) or language,
        "words": words,
        "speaker": None,
    }
    d["low_confidence"] = segment_is_low_confidence(d)
    return d


def transcribe_file(media_path: Path, *, duration: float, settings, ctx: Optional[JobContext] = None,
                    work_name: str = "audio") -> dict[str, Any]:
    """Transcribe a media file and return the transcript payload (segments, sentences, language)."""
    wav = tmp_path(f"{work_name}.wav")
    try:
        prog = ctx.sub(0.0, 0.08, "Extracting audio (16 kHz mono)") if ctx else None
        extract_audio_wav(media_path, wav, duration=duration, on_progress=prog,
                          should_cancel=ctx.should_cancel if ctx else None)
        device, compute_type = resolve_device(settings.whisper_device, settings.whisper_compute_type)
        if ctx:
            ctx.progress(0.09, f"Loading Whisper model '{settings.whisper_model}' on {device.upper()}", force=True)
        model = get_model(settings.whisper_model, device, compute_type)

        w, total = _read_wav(wav)
        try:
            # Detect language on up to the first 5 minutes (sampled), Creole-first decision.
            sample = np.frombuffer(w.readframes(min(total, SR * 300)), dtype=np.int16).astype(np.float32) / 32768.0
            w.rewind()
            if ctx:
                ctx.progress(0.1, "Detecting language", force=True)
            if settings.transcription_language in ("ht", "fr", "en"):
                probs = [(settings.transcription_language, 1.0)]
            else:
                lang, prob, all_probs = model.detect_language(sample, vad_filter=True)
                probs = sorted(all_probs or [(lang, prob)], key=lambda x: -x[1])
            language, lang_detail = choose_language(probs, settings.transcription_language)
            multilingual = settings.transcription_language == "multilingual"

            segments: list[dict[str, Any]] = []
            pos = 0
            while pos < total:
                if ctx:
                    ctx.check_cancel()
                want = min(total - pos, WINDOW_SECONDS * SR)
                w.setpos(pos)
                audio = np.frombuffer(w.readframes(want), dtype=np.int16).astype(np.float32) / 32768.0
                if pos + want < total:
                    cut = _quiet_cut(audio, SEARCH_TAIL_SECONDS)
                    audio = audio[:cut]
                offset = pos / SR
                seg_iter, _info = model.transcribe(
                    audio,
                    language=language,
                    task="transcribe",
                    beam_size=5,
                    word_timestamps=True,
                    vad_filter=settings.vad_filter,
                    vad_parameters={"min_silence_duration_ms": 500},
                    condition_on_previous_text=False,
                    multilingual=multilingual,
                )
                for seg in seg_iter:
                    if ctx:
                        ctx.check_cancel()
                    d = _segment_to_dict(seg, offset, language)
                    d["id"] = len(segments)
                    segments.append(d)
                    if ctx:
                        ctx.progress(0.12 + 0.83 * min(1.0, d["end"] / max(duration, 1e-6)),
                                     f"Transcribing… {int(d['end'] // 60)} / {int(duration // 60)} min")
                pos += len(audio)
        finally:
            w.close()

        if settings.speaker_identification:
            if ctx:
                ctx.progress(0.96, "Identifying speakers", force=True)
            lang_detail["speakers"] = assign_speakers(wav, segments)

        sentences = build_sentences(segments)
        langs: dict[str, int] = {}
        for sgm in segments:
            if sgm.get("language"):
                langs[sgm["language"]] = langs.get(sgm["language"], 0) + 1
        lang_detail["segment_languages"] = langs
        return {
            "model": settings.whisper_model,
            "device": device,
            "language": language or (max(langs, key=langs.get) if langs else None),
            "language_probability": dict(probs).get(language or "", None),
            "language_detail": lang_detail,
            "segments": segments,
            "sentences": sentences,
        }
    finally:
        wav.unlink(missing_ok=True)


def assign_speakers(wav: Path, segments: list[dict[str, Any]]) -> dict[str, Any]:
    """Optional speaker diarization with pyannote.audio (needs HF_TOKEN + accepted model terms)."""
    token = os.environ.get("HF_TOKEN")
    try:
        from pyannote.audio import Pipeline  # type: ignore
    except ImportError:
        return {"enabled": False, "reason": "pyannote.audio is not installed (pip install pyannote.audio)"}
    if not token:
        return {"enabled": False, "reason": "Set HF_TOKEN in backend/.env to enable speaker identification"}
    try:
        pipe = Pipeline.from_pretrained("pyannote/speaker-diarization-3.1", use_auth_token=token)
        diar = pipe(str(wav))
        turns = [(t.start, t.end, spk) for t, _, spk in diar.itertracks(yield_label=True)]
    except Exception as e:  # noqa: BLE001
        return {"enabled": False, "reason": f"diarization failed: {e}"}
    for seg in segments:
        best, best_overlap = None, 0.0
        for s, e, spk in turns:
            ov = min(e, seg["end"]) - max(s, seg["start"])
            if ov > best_overlap:
                best, best_overlap = spk, ov
        seg["speaker"] = best
    return {"enabled": True, "speakers": sorted({t[2] for t in turns})}


def _store_transcript(video_id: int, payload: dict[str, Any], key: str) -> None:
    with session_scope() as s:
        tr = s.query(Transcript).filter_by(video_id=video_id).one_or_none()
        if tr is None:
            tr = Transcript(video_id=video_id, model=payload["model"])
            s.add(tr)
        tr.model = payload["model"]
        tr.language = payload.get("language")
        tr.language_probability = payload.get("language_probability")
        tr.language_detail = payload.get("language_detail") or {}
        tr.segments = payload["segments"]
        tr.sentences = payload["sentences"]
        tr.cache_key = key
        tr.edited = False


@register("transcribe")
def transcribe_job(ctx: JobContext, params: dict) -> dict:
    video_id = params["video_id"]
    settings = load_settings()
    if params.get("whisper_model"):
        settings = settings.model_copy(update={"whisper_model": params["whisper_model"]})
    if params.get("language"):
        settings = settings.model_copy(update={"transcription_language": params["language"]})
    with session_scope() as s:
        v = s.get(Video, video_id)
        if v is None or not v.file_path:
            raise RuntimeError("video not found or has no file")
        if not v.has_audio:
            raise RuntimeError("this video has no audio track to transcribe")
        v.status = "transcribing"
        path, duration, sha = Path(v.file_path), v.duration or 0.0, v.sha256 or ""
    key = cache_key(sha, settings.whisper_model, settings.transcription_language, settings.vad_filter)
    force = bool(params.get("force"))
    if not force and sha:
        with session_scope() as s:
            hit = s.get(TranscriptCache, key)
            cached_path = Path(hit.payload_path) if hit else None
        if cached_path and cached_path.exists():
            ctx.progress(0.9, "Using cached transcript", force=True)
            payload = json.loads(cached_path.read_text())
            _store_transcript(video_id, payload, key)
            return {"cached": True, "sentences": len(payload["sentences"])}

    payload = transcribe_file(path, duration=duration, settings=settings, ctx=ctx, work_name=f"tr_{video_id}_{ctx.job_id}")
    ctx.progress(0.98, "Saving transcript", force=True)
    env.cache_dir.mkdir(parents=True, exist_ok=True)
    cache_file = env.cache_dir / f"transcript_{key}.json"
    cache_file.write_text(json.dumps(payload, ensure_ascii=False))
    with session_scope() as s:
        row = s.get(TranscriptCache, key)
        if row is None:
            s.add(TranscriptCache(key=key, sha256=sha, model=settings.whisper_model, payload_path=str(cache_file)))
        else:
            row.payload_path = str(cache_file)
    _store_transcript(video_id, payload, key)
    low = sum(1 for x in payload["sentences"] if x.get("low_confidence"))
    return {"cached": False, "sentences": len(payload["sentences"]), "low_confidence": low,
            "language": payload.get("language")}
