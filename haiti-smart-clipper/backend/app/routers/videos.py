from __future__ import annotations

import hashlib
import shutil
import uuid
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, Request, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Analysis, Clip, Job, Transcript, Video
from ..schemas import AnalyzeIn, JobOut, TranscribeIn, UrlIngestIn, VideoDetail, VideoOut, VideoPatch
from ..services import ingest, jobs
from ..services.media import SUPPORTED_UPLOAD_EXTS
from ..services.storage import StorageLimitError, ensure_capacity, remove_video_files, tmp_path, video_dir
from ..settings_store import load_settings

router = APIRouter(prefix="/api/videos", tags=["videos"])

ACTIVE = ("queued", "running")


def _active_job(db: Session, video_id: int) -> Optional[Job]:
    return db.scalar(select(Job).where(Job.video_id == video_id, Job.status.in_(ACTIVE)).order_by(Job.id.desc()))


def video_out(db: Session, v: Video, cls=VideoOut):
    data = cls.model_validate(v, from_attributes=True)
    data.has_thumbnail = bool(v.thumbnail_path and Path(v.thumbnail_path).exists())
    data.has_preview_proxy = bool(v.preview_path and Path(v.preview_path).exists())
    data.clip_count = db.scalar(select(func.count(Clip.id)).where(Clip.video_id == v.id)) or 0
    job = _active_job(db, v.id)
    data.active_job = JobOut.model_validate(job) if job else None
    return data


def _get(db: Session, video_id: int) -> Video:
    v = db.get(Video, video_id)
    if v is None:
        raise HTTPException(404, "Video not found")
    return v


@router.get("", response_model=list[VideoOut])
def list_videos(db: Session = Depends(get_db)):
    return [video_out(db, v) for v in db.scalars(select(Video).order_by(Video.id.desc()))]


@router.get("/{video_id}", response_model=VideoDetail)
def get_video(video_id: int, db: Session = Depends(get_db)):
    v = _get(db, video_id)
    d = video_out(db, v, VideoDetail)
    d.waveform = v.waveform
    d.media_info = v.media_info or {}
    d.jobs = [JobOut.model_validate(j) for j in db.scalars(
        select(Job).where(Job.video_id == video_id).order_by(Job.id.desc()).limit(20))]
    a = db.scalar(select(Analysis).where(Analysis.video_id == video_id).order_by(Analysis.id.desc()))
    if a:
        d.latest_analysis = {"id": a.id, "mode": a.mode, "topic": a.topic, "provider": a.provider, "model": a.model,
                             "global_summary": a.global_summary, "skip_segments": a.skip_segments,
                             "stats": a.stats, "created_at": a.created_at.isoformat()}
    d.has_transcript = db.scalar(select(Transcript.id).where(Transcript.video_id == video_id)) is not None
    return d


@router.patch("/{video_id}", response_model=VideoOut)
def patch_video(video_id: int, body: VideoPatch, db: Session = Depends(get_db)):
    v = _get(db, video_id)
    for k, val in body.model_dump(exclude_unset=True).items():
        setattr(v, k, val)
    db.commit()
    return video_out(db, v)


@router.delete("/{video_id}")
def delete_video(video_id: int, db: Session = Depends(get_db)):
    v = _get(db, video_id)
    for j in db.scalars(select(Job).where(Job.video_id == video_id, Job.status.in_(ACTIVE))):
        jobs.cancel(j.id)
    db.delete(v)
    db.commit()
    remove_video_files(video_id)
    return {"deleted": video_id}


@router.post("/upload")
async def upload_videos(request: Request, files: list[UploadFile] = File(...), db: Session = Depends(get_db)):
    settings = load_settings(db)
    try:
        ensure_capacity(settings.max_storage_gb, int(request.headers.get("content-length") or 0))
    except StorageLimitError as e:
        raise HTTPException(507, str(e)) from e
    results = []
    for f in files:
        name = Path(f.filename or "upload").name
        ext = Path(name).suffix.lower()
        if ext not in SUPPORTED_UPLOAD_EXTS:
            results.append({"filename": name, "error": f"Unsupported file type '{ext}'. Use MP4, MOV, MKV or WebM."})
            continue
        tmp = tmp_path(f"upload_{uuid.uuid4().hex}{ext}")
        h = hashlib.sha256()
        size = 0
        with open(tmp, "wb") as out:
            while chunk := await f.read(8 * 1024 * 1024):
                h.update(chunk)
                out.write(chunk)
                size += len(chunk)
        digest = h.hexdigest()
        if size == 0:
            tmp.unlink(missing_ok=True)
            results.append({"filename": name, "error": "The file is empty."})
            continue
        existing = db.scalar(select(Video).where(Video.sha256 == digest))
        if existing is not None:
            tmp.unlink(missing_ok=True)
            results.append({"filename": name, "duplicate": True, "video": video_out(db, existing).model_dump(mode="json"),
                            "message": f"This file was already uploaded as “{existing.title}”."})
            continue
        v = Video(title=Path(name).stem[:500], source_type="upload", original_filename=name, sha256=digest,
                  size_bytes=size, status="processing", source_attribution=None)
        db.add(v)
        db.commit()
        dest = video_dir(v.id) / f"source{ext}"
        shutil.move(str(tmp), dest)
        v.file_path = str(dest)
        db.commit()
        job_id = jobs.enqueue("process", video_id=v.id, params={"video_id": v.id})
        results.append({"filename": name, "duplicate": False, "job_id": job_id,
                        "video": video_out(db, v).model_dump(mode="json")})
    return {"results": results}


@router.get("/url/info")
def url_info(url: str = Query(...)):
    try:
        platform = ingest.classify_url(url)
        info = ingest.fetch_info(url)
    except ingest.IngestError as e:
        raise HTTPException(422, str(e)) from e
    f = ingest.info_to_fields(info, platform)
    return {"platform": platform, "url": info.get("webpage_url") or url, **f,
            "live_status": info.get("live_status")}


@router.post("/url")
def ingest_url(body: UrlIngestIn, db: Session = Depends(get_db)):
    url = ingest.normalize_url(body.url)
    try:
        platform = ingest.classify_url(url)
    except ingest.IngestError as e:
        raise HTTPException(422, str(e)) from e
    existing = ingest.find_existing_by_url(db, url)
    if existing is not None and existing.status != "error":
        return {"duplicate": True, "video": video_out(db, existing).model_dump(mode="json"),
                "message": f"This link was already imported as “{existing.title}”."}
    if existing is not None:
        v = existing
        v.status, v.error = "downloading", None
    else:
        v = Video(title=url, source_type="url", source_url=url, status="downloading",
                  permission_status=body.permission_status or "unknown",
                  source_attribution=f"{platform.capitalize()} — {url}")
        db.add(v)
    db.commit()
    job_id = jobs.enqueue("ingest_url", video_id=v.id, params={"video_id": v.id, "url": url}, max_attempts=2)
    return {"duplicate": False, "job_id": job_id, "video": video_out(db, v).model_dump(mode="json")}


def _media_response(path: Optional[str], media_type: str):
    if not path or not Path(path).exists():
        raise HTTPException(404, "File not available")
    return FileResponse(path, media_type=media_type)


@router.get("/{video_id}/media")
def get_media(video_id: int, original: bool = False, db: Session = Depends(get_db)):
    v = _get(db, video_id)
    if not original and v.preview_path and Path(v.preview_path).exists():
        return _media_response(v.preview_path, "video/mp4")
    ext = Path(v.file_path or "").suffix.lower()
    mt = {".webm": "video/webm", ".mkv": "video/x-matroska", ".mov": "video/quicktime"}.get(ext, "video/mp4")
    return _media_response(v.file_path, mt)


@router.get("/{video_id}/thumbnail")
def get_thumbnail(video_id: int, db: Session = Depends(get_db)):
    v = _get(db, video_id)
    return _media_response(v.thumbnail_path, "image/jpeg")


@router.post("/{video_id}/process")
def reprocess(video_id: int, db: Session = Depends(get_db)):
    v = _get(db, video_id)
    if not v.file_path:
        raise HTTPException(409, "Video has no local file yet")
    return {"job_id": jobs.enqueue("process", video_id=v.id, params={"video_id": v.id})}


@router.post("/{video_id}/transcribe")
def transcribe(video_id: int, body: TranscribeIn, db: Session = Depends(get_db)):
    v = _get(db, video_id)
    if not v.file_path or v.duration is None:
        raise HTTPException(409, "The video must finish processing before transcription")
    if db.scalar(select(Job).where(Job.video_id == video_id, Job.type == "transcribe", Job.status.in_(ACTIVE))):
        raise HTTPException(409, "A transcription is already running for this video")
    params = {"video_id": video_id, **body.model_dump(exclude_none=True)}
    return {"job_id": jobs.enqueue("transcribe", video_id=video_id, params=params)}


@router.post("/{video_id}/analyze")
def analyze(video_id: int, body: AnalyzeIn, db: Session = Depends(get_db)):
    _get(db, video_id)
    if db.scalar(select(Transcript.id).where(Transcript.video_id == video_id)) is None:
        raise HTTPException(409, "Transcribe the video before analyzing it")
    if body.mode == "topic" and not (body.topic or "").strip():
        raise HTTPException(422, "Topic Search needs a person, event, subject or keyword")
    if db.scalar(select(Job).where(Job.video_id == video_id, Job.type == "analyze", Job.status.in_(ACTIVE))):
        raise HTTPException(409, "An analysis is already running for this video")
    params = {"video_id": video_id, **body.model_dump(exclude_none=True)}
    return {"job_id": jobs.enqueue("analyze", video_id=video_id, params=params, max_attempts=2)}
