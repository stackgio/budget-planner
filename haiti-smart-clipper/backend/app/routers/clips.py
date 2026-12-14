from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Clip, Transcript, Video
from ..schemas import ClipCreate, ClipOut, ClipPatch, MergeIn, ReorderIn, SplitIn
from ..services import media
from ..services.analysis.validation import ClipValidationError, validate_manual_range
from ..services.storage import video_dir
from ..services.transcript_utils import text_between

router = APIRouter(prefix="/api", tags=["clips"])


def _sentences(db: Session, video_id: int) -> list[dict]:
    tr = db.query(Transcript).filter_by(video_id=video_id).one_or_none()
    return list(tr.sentences) if tr else []


def _video(db: Session, video_id: int) -> Video:
    v = db.get(Video, video_id)
    if v is None:
        raise HTTPException(404, "Video not found")
    if not v.duration:
        raise HTTPException(409, "Video duration is unknown (still processing)")
    return v


def _clip(db: Session, clip_id: int) -> Clip:
    c = db.get(Clip, clip_id)
    if c is None:
        raise HTTPException(404, "Clip not found")
    return c


def _validate(start: float, end: float, duration: float) -> tuple[float, float]:
    try:
        return validate_manual_range(start, end, duration)
    except ClipValidationError as e:
        raise HTTPException(422, str(e)) from e


@router.get("/videos/{video_id}/clips", response_model=list[ClipOut])
def list_clips(video_id: int, db: Session = Depends(get_db)):
    return list(db.scalars(select(Clip).where(Clip.video_id == video_id)
                           .order_by(Clip.selected.desc(), Clip.sort_order, Clip.importance.desc(), Clip.start)))


@router.post("/videos/{video_id}/clips", response_model=ClipOut)
def create_clip(video_id: int, body: ClipCreate, db: Session = Depends(get_db)):
    v = _video(db, video_id)
    start, end = _validate(body.start, body.end, v.duration)
    max_order = db.scalar(select(Clip.sort_order).where(Clip.video_id == video_id).order_by(Clip.sort_order.desc()))
    c = Clip(video_id=video_id, origin="manual", title=body.title.strip() or "Klip manyèl", start=start, end=end,
             transcript_text=text_between(_sentences(db, video_id), start, end),
             source_attribution=v.source_attribution or v.uploader or v.source_url or v.original_filename or "",
             verification_status="unverified", sort_order=(max_order or 0) + 1, importance=0)
    db.add(c)
    db.commit()
    return c


@router.patch("/clips/{clip_id}", response_model=ClipOut)
def patch_clip(clip_id: int, body: ClipPatch, db: Session = Depends(get_db)):
    c = _clip(db, clip_id)
    data = body.model_dump(exclude_unset=True)
    if "start" in data or "end" in data:
        v = _video(db, c.video_id)
        start, end = _validate(data.get("start", c.start), data.get("end", c.end), v.duration)
        c.start, c.end = start, end
        c.transcript_text = text_between(_sentences(db, c.video_id), start, end)
        data.pop("start", None)
        data.pop("end", None)
    for k, val in data.items():
        setattr(c, k, val)
    db.commit()
    return c


@router.delete("/clips/{clip_id}")
def delete_clip(clip_id: int, db: Session = Depends(get_db)):
    c = _clip(db, clip_id)
    db.delete(c)
    db.commit()
    return {"deleted": clip_id}


@router.post("/clips/{clip_id}/split", response_model=list[ClipOut])
def split_clip(clip_id: int, body: SplitIn, db: Session = Depends(get_db)):
    c = _clip(db, clip_id)
    if not (c.start + 0.1 < body.at < c.end - 0.1):
        raise HTTPException(422, "Split point must be inside the clip")
    sentences = _sentences(db, c.video_id)
    second = Clip(**{k: getattr(c, k) for k in (
        "video_id", "analysis_id", "summary_ht", "importance", "reason", "category", "speakers", "youtube_title_ht",
        "intro_ht", "verification_status", "verification_notes", "source_attribution", "selected")})
    second.origin = "split"
    second.title = f"{c.title} (2)"
    second.start, second.end = round(body.at, 3), c.end
    second.sort_order = c.sort_order + 1
    second.context_warning = "Split from a longer clip: check that the statement is still complete."
    c.end = round(body.at, 3)
    c.title = f"{c.title} (1)"
    c.context_warning = second.context_warning
    c.transcript_text = text_between(sentences, c.start, c.end)
    second.transcript_text = text_between(sentences, second.start, second.end)
    db.add(second)
    db.commit()
    return [c, second]


@router.post("/clips/merge", response_model=ClipOut)
def merge_clips(body: MergeIn, db: Session = Depends(get_db)):
    clips = [_clip(db, cid) for cid in body.clip_ids]
    if len({c.video_id for c in clips}) != 1:
        raise HTTPException(422, "Clips must come from the same video")
    clips.sort(key=lambda c: c.start)
    first = max(clips, key=lambda c: c.importance)
    start, end = clips[0].start, max(c.end for c in clips)
    sentences = _sentences(db, clips[0].video_id)
    merged = Clip(
        video_id=first.video_id, analysis_id=first.analysis_id, origin="merge",
        title=" + ".join(c.title for c in clips)[:500] if len(clips) <= 3 else f"{first.title} (+{len(clips) - 1})",
        start=start, end=end, transcript_text=text_between(sentences, start, end),
        summary_ht="\n".join(c.summary_ht for c in clips if c.summary_ht), importance=first.importance,
        reason=first.reason, category=first.category,
        speakers=sorted({s for c in clips for s in (c.speakers or [])}), youtube_title_ht=first.youtube_title_ht,
        intro_ht=first.intro_ht, verification_status=first.verification_status,
        verification_notes="\n".join(c.verification_notes for c in clips if c.verification_notes),
        source_attribution=first.source_attribution, selected=any(c.selected for c in clips),
        sort_order=min(c.sort_order for c in clips),
        context_warning=("Merged clips include the footage between them." if any(
            b.start - a.end > 1.0 for a, b in zip(clips, clips[1:])) else ""),
    )
    for c in clips:
        db.delete(c)
    db.add(merged)
    db.commit()
    return merged


@router.post("/videos/{video_id}/clips/reorder")
def reorder(video_id: int, body: ReorderIn, db: Session = Depends(get_db)):
    for i, cid in enumerate(body.clip_ids):
        c = db.get(Clip, cid)
        if c is None or c.video_id != video_id:
            raise HTTPException(422, f"Clip {cid} does not belong to this video")
        c.sort_order = i
    db.commit()
    return {"ok": True}


@router.get("/clips/{clip_id}/thumbnail")
def clip_thumbnail(clip_id: int, db: Session = Depends(get_db)):
    c = _clip(db, clip_id)
    v = db.get(Video, c.video_id)
    if not v.file_path or not v.width:
        raise HTTPException(404, "No video stream")
    at = c.start + min(1.5, c.duration / 2)
    path = video_dir(v.id) / "clip_thumbs" / f"{int(at * 1000)}.jpg"
    if not path.exists():
        try:
            media.make_thumbnail(Path(v.file_path), path, at=at, width=480)
        except media.MediaError as e:
            raise HTTPException(500, str(e)) from e
    return FileResponse(path, media_type="image/jpeg", headers={"Cache-Control": "max-age=86400"})
