from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from ..db import get_db
from ..models import Transcript, Video
from ..schemas import SentenceEdit
from ..services.timeutil import format_timestamp
from ..services.transcript_utils import search_sentences, to_srt

router = APIRouter(prefix="/api/videos/{video_id}/transcript", tags=["transcript"])


def _get(db: Session, video_id: int) -> Transcript:
    tr = db.query(Transcript).filter_by(video_id=video_id).one_or_none()
    if tr is None:
        raise HTTPException(404, "No transcript yet")
    return tr


@router.get("")
def get_transcript(video_id: int, include_segments: bool = False, db: Session = Depends(get_db)):
    tr = _get(db, video_id)
    low = sum(1 for s in tr.sentences if s.get("low_confidence"))
    out = {
        "video_id": video_id, "model": tr.model, "language": tr.language,
        "language_probability": tr.language_probability, "language_detail": tr.language_detail,
        "edited": tr.edited, "sentences": tr.sentences, "low_confidence_count": low,
        "created_at": tr.created_at, "updated_at": tr.updated_at,
    }
    if include_segments:
        out["segments"] = tr.segments
    return out


@router.patch("/sentences/{sentence_id}")
def edit_sentence(video_id: int, sentence_id: int, body: SentenceEdit, db: Session = Depends(get_db)):
    tr = _get(db, video_id)
    text = body.text.strip()
    if not text:
        raise HTTPException(422, "Sentence text cannot be empty")
    sentences = list(tr.sentences)
    if not 0 <= sentence_id < len(sentences):
        raise HTTPException(404, "Sentence not found")
    s = dict(sentences[sentence_id])
    if s["text"] != text:
        s.setdefault("original_text", s["text"])
        s["text"] = text
        s["edited"] = True
        s["low_confidence"] = False  # reviewed by a human
        sentences[sentence_id] = s
        tr.sentences = sentences
        tr.edited = True
        flag_modified(tr, "sentences")
        db.commit()
    return s


@router.get("/search")
def search(video_id: int, q: str = Query(..., min_length=1), db: Session = Depends(get_db)):
    tr = _get(db, video_id)
    hits = search_sentences(tr.sentences, q)
    return {"query": q, "count": len(hits), "results": hits}


@router.get("/srt", response_class=PlainTextResponse)
def srt(video_id: int, db: Session = Depends(get_db)):
    tr = _get(db, video_id)
    v = db.get(Video, video_id)
    return PlainTextResponse(to_srt(tr.sentences), media_type="application/x-subrip",
                             headers={"Content-Disposition": f'attachment; filename="video_{v.id}.srt"'})


@router.get("/txt", response_class=PlainTextResponse)
def txt(video_id: int, db: Session = Depends(get_db)):
    tr = _get(db, video_id)
    lines = [f"[{format_timestamp(s['start'])}] {s['text']}" for s in tr.sentences]
    return PlainTextResponse("\n".join(lines) + "\n",
                             headers={"Content-Disposition": f'attachment; filename="video_{video_id}.txt"'})
