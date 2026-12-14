from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Job, Video
from ..schemas import JobOut
from ..services import jobs as jobsvc

router = APIRouter(prefix="/api/jobs", tags=["jobs"])


@router.get("", response_model=list[JobOut])
def list_jobs(video_id: Optional[int] = None, status: Optional[str] = None, limit: int = 100,
              db: Session = Depends(get_db)):
    q = select(Job).order_by(Job.id.desc()).limit(min(limit, 500))
    if video_id:
        q = q.where(Job.video_id == video_id)
    if status:
        q = q.where(Job.status.in_(status.split(",")))
    return list(db.scalars(q))


@router.get("/{job_id}", response_model=JobOut)
def get_job(job_id: int, db: Session = Depends(get_db)):
    j = db.get(Job, job_id)
    if j is None:
        raise HTTPException(404, "Job not found")
    return j


@router.post("/{job_id}/cancel")
def cancel(job_id: int):
    try:
        return {"status": jobsvc.cancel(job_id)}
    except KeyError as e:
        raise HTTPException(404, "Job not found") from e


@router.post("/{job_id}/retry")
def retry(job_id: int, db: Session = Depends(get_db)):
    j = db.get(Job, job_id)
    if j is None:
        raise HTTPException(404, "Job not found")
    try:
        jobsvc.retry(job_id)
    except ValueError as e:
        raise HTTPException(409, str(e)) from e
    if j.video_id and j.type in ("process", "ingest_url"):
        v = db.get(Video, j.video_id)
        if v is not None:
            v.status = "downloading" if j.type == "ingest_url" else "processing"
            v.error = None
            db.commit()
    return {"status": "queued"}
