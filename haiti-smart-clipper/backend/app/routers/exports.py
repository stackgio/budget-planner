from __future__ import annotations

import shutil
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Clip, Export, Job, Video
from ..schemas import ExportIn, ExportOut, JobOut
from ..services import jobs
from ..settings_store import load_settings

router = APIRouter(prefix="/api/exports", tags=["exports"])


def export_out(db: Session, ex: Export) -> ExportOut:
    out = ExportOut.model_validate(ex)
    job = db.get(Job, ex.job_id) if ex.job_id else None
    out.job = JobOut.model_validate(job) if job else None
    v = db.get(Video, ex.video_id)
    out.video_title = v.title if v else None
    return out


@router.post("", response_model=ExportOut)
def create_export(body: ExportIn, db: Session = Depends(get_db)):
    if not body.approved:
        raise HTTPException(422, "Manual approval is required before exporting. Review the clips and approve the export.")
    if not body.permission_acknowledged:
        raise HTTPException(422, "Please acknowledge that extracting footage does not grant permission to republish it.")
    v = db.get(Video, body.video_id)
    if v is None or not v.file_path:
        raise HTTPException(404, "Video not found")
    clips = [db.get(Clip, cid) for cid in body.clip_ids]
    if any(c is None or c.video_id != v.id for c in clips):
        raise HTTPException(422, "All clips must exist and belong to this video")
    settings = load_settings(db)
    opts = {
        "preset": settings.export_preset, "video_bitrate_mbps": settings.video_bitrate_mbps,
        "normalize_audio": settings.normalize_audio, "burn_subtitles": settings.burn_subtitles,
        "subtitle_font_size": settings.subtitle_font_size, "subtitle_position": settings.subtitle_position,
        "logo_path": settings.logo_path, "logo_position": settings.logo_position,
        "intro_video_path": settings.intro_video_path, "outro_video_path": settings.outro_video_path,
    }
    allowed = set(opts)
    for k, val in body.options.items():
        if k in allowed:
            opts[k] = val
    # Toggle-style overrides: use_logo/use_intro/use_outro=False disable the configured asset.
    for flag, key in (("use_logo", "logo_path"), ("use_intro", "intro_video_path"), ("use_outro", "outro_video_path")):
        if body.options.get(flag) is False:
            opts[key] = None
    ex = Export(video_id=v.id, kind=body.kind, clip_ids=body.clip_ids, options=opts, status="queued",
                approved_by_user=True)
    db.add(ex)
    db.commit()
    ex.job_id = jobs.enqueue("export", video_id=v.id, params={"export_id": ex.id, "video_id": v.id}, max_attempts=2)
    db.commit()
    return export_out(db, ex)


@router.get("", response_model=list[ExportOut])
def list_exports(video_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = select(Export).order_by(Export.id.desc())
    if video_id:
        q = q.where(Export.video_id == video_id)
    return [export_out(db, e) for e in db.scalars(q.limit(200))]


@router.get("/{export_id}", response_model=ExportOut)
def get_export(export_id: int, db: Session = Depends(get_db)):
    ex = db.get(Export, export_id)
    if ex is None:
        raise HTTPException(404, "Export not found")
    return export_out(db, ex)


@router.get("/{export_id}/zip")
def download_zip(export_id: int, db: Session = Depends(get_db)):
    ex = db.get(Export, export_id)
    if ex is None or not ex.zip_path or not Path(ex.zip_path).exists():
        raise HTTPException(404, "ZIP not available")
    return FileResponse(ex.zip_path, filename=Path(ex.zip_path).name, media_type="application/zip")


@router.get("/{export_id}/files/{relpath:path}")
def download_file(export_id: int, relpath: str, download: bool = False, db: Session = Depends(get_db)):
    ex = db.get(Export, export_id)
    if ex is None or not ex.output_dir:
        raise HTTPException(404, "Export not found")
    root = Path(ex.output_dir).resolve()
    path = (root / relpath).resolve()
    if root not in path.parents or not path.is_file():
        raise HTTPException(404, "File not found")
    return FileResponse(path, filename=path.name if download else None)


@router.delete("/{export_id}")
def delete_export(export_id: int, db: Session = Depends(get_db)):
    ex = db.get(Export, export_id)
    if ex is None:
        raise HTTPException(404, "Export not found")
    if ex.job_id:
        job = db.get(Job, ex.job_id)
        if job and job.status in ("queued", "running"):
            jobs.cancel(job.id)
    if ex.output_dir:
        shutil.rmtree(ex.output_dir, ignore_errors=True)
    db.delete(ex)
    db.commit()
    return {"deleted": export_id}
