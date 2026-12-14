from __future__ import annotations

from datetime import datetime
from typing import Any, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class JobOut(ORM):
    id: int
    type: str
    video_id: Optional[int]
    status: str
    progress: float
    stage: str
    params: dict[str, Any]
    result: dict[str, Any]
    error: Optional[str]
    attempts: int
    max_attempts: int
    created_at: datetime
    started_at: Optional[datetime]
    finished_at: Optional[datetime]


class VideoOut(ORM):
    id: int
    title: str
    source_type: str
    source_url: Optional[str]
    original_filename: Optional[str]
    duration: Optional[float]
    width: Optional[int]
    height: Optional[int]
    fps: Optional[float]
    video_codec: Optional[str]
    audio_codec: Optional[str]
    has_audio: bool
    size_bytes: Optional[int]
    uploader: Optional[str]
    publication_date: Optional[str]
    source_attribution: Optional[str]
    permission_status: str
    permission_notes: Optional[str]
    remote_thumbnail_url: Optional[str]
    status: str
    error: Optional[str]
    created_at: datetime
    updated_at: datetime
    has_thumbnail: bool = False
    has_preview_proxy: bool = False
    clip_count: int = 0
    active_job: Optional[JobOut] = None


class VideoDetail(VideoOut):
    waveform: Optional[list[float]] = None
    media_info: dict[str, Any] = {}
    jobs: list[JobOut] = []
    latest_analysis: Optional[dict[str, Any]] = None
    has_transcript: bool = False


class VideoPatch(BaseModel):
    title: Optional[str] = None
    uploader: Optional[str] = None
    publication_date: Optional[str] = None
    source_attribution: Optional[str] = None
    permission_status: Optional[Literal["unknown", "own_content", "permission_granted", "fair_use_review",
                                        "not_permitted"]] = None
    permission_notes: Optional[str] = None


class UrlIngestIn(BaseModel):
    url: str
    permission_status: Optional[str] = None


class TranscribeIn(BaseModel):
    force: bool = False
    whisper_model: Optional[str] = None
    language: Optional[Literal["auto_prefer_ht", "ht", "fr", "en", "auto", "multilingual"]] = None


class AnalyzeIn(BaseModel):
    mode: Literal["important", "let_speak", "topic", "breaking"] = "important"
    topic: Optional[str] = None
    num_clips: Optional[int] = Field(default=None, ge=1, le=100)
    min_clip_seconds: Optional[float] = Field(default=None, ge=0)
    max_clip_seconds: Optional[float] = Field(default=None, gt=0)
    importance_threshold: Optional[int] = Field(default=None, ge=0, le=100)
    replace: bool = True


class SentenceEdit(BaseModel):
    text: str


class ClipOut(ORM):
    id: int
    video_id: int
    analysis_id: Optional[int]
    origin: str
    status: str
    title: str
    start: float
    end: float
    duration: float
    transcript_text: str
    summary_ht: str
    importance: int
    reason: str
    category: str
    speakers: list[str]
    youtube_title_ht: str
    intro_ht: str
    verification_status: str
    verification_notes: str
    source_attribution: str
    context_warning: str
    selected: bool
    sort_order: int
    created_at: datetime
    updated_at: datetime


class ClipCreate(BaseModel):
    start: float
    end: float
    title: str = "Klip manyèl"


class ClipPatch(BaseModel):
    title: Optional[str] = None
    start: Optional[float] = None
    end: Optional[float] = None
    selected: Optional[bool] = None
    sort_order: Optional[int] = None
    summary_ht: Optional[str] = None
    youtube_title_ht: Optional[str] = None
    intro_ht: Optional[str] = None
    category: Optional[str] = None
    verification_status: Optional[str] = None
    verification_notes: Optional[str] = None
    importance: Optional[int] = Field(default=None, ge=0, le=100)


class SplitIn(BaseModel):
    at: float


class MergeIn(BaseModel):
    clip_ids: list[int] = Field(min_length=2)


class ReorderIn(BaseModel):
    clip_ids: list[int]


class ExportIn(BaseModel):
    video_id: int
    clip_ids: list[int] = Field(min_length=1)
    kind: Literal["individual", "combined"] = "individual"
    approved: bool = False
    permission_acknowledged: bool = False
    options: dict[str, Any] = {}


class ExportOut(ORM):
    id: int
    video_id: int
    job_id: Optional[int]
    kind: str
    clip_ids: list[int]
    options: dict[str, Any]
    status: str
    output_dir: Optional[str]
    files: list[dict[str, Any]]
    zip_path: Optional[str]
    approved_by_user: bool
    created_at: datetime
    job: Optional[JobOut] = None
    video_title: Optional[str] = None


class ApiKeyIn(BaseModel):
    provider: Literal["anthropic", "openai"]
    key: str = ""
