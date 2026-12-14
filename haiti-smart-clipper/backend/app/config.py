"""Static configuration (environment) and user-editable runtime settings.

Static settings come from environment variables / ``backend/.env``.
Runtime settings (the Settings page) are stored in SQLite and fall back to
the defaults defined in :class:`RuntimeSettings`.
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Literal, Optional

from dotenv import load_dotenv
from pydantic import BaseModel, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = BACKEND_DIR / ".env"

# Load .env into the process environment so provider SDK-style variables
# (ANTHROPIC_API_KEY, OPENAI_API_KEY, HF_TOKEN ...) are visible everywhere.
load_dotenv(ENV_FILE, override=False)


class EnvSettings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="HSC_", env_file=str(ENV_FILE), extra="ignore")

    data_dir: Path = BACKEND_DIR / "data"
    database_url: Optional[str] = None
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    worker_threads: int = 2
    ffmpeg_bin: str = "ffmpeg"
    ffprobe_bin: str = "ffprobe"
    whisper_download_root: Optional[Path] = None

    @property
    def db_url(self) -> str:
        return self.database_url or f"sqlite:///{self.data_dir / 'clipper.db'}"

    @property
    def media_dir(self) -> Path:
        return self.data_dir / "media"

    @property
    def cache_dir(self) -> Path:
        return self.data_dir / "cache"

    @property
    def tmp_dir(self) -> Path:
        return self.data_dir / "tmp"

    @property
    def exports_dir(self) -> Path:
        return self.data_dir / "exports"

    @property
    def assets_dir(self) -> Path:
        return self.data_dir / "assets"

    def ensure_dirs(self) -> None:
        for d in (self.data_dir, self.media_dir, self.cache_dir, self.tmp_dir, self.exports_dir, self.assets_dir):
            d.mkdir(parents=True, exist_ok=True)


env = EnvSettings()


TranscriptionLanguage = Literal["auto_prefer_ht", "ht", "fr", "en", "auto", "multilingual"]


class RuntimeSettings(BaseModel):
    """Everything the Settings page can change. Defaults are the product defaults."""

    # AI provider
    ai_provider: Literal["anthropic", "openai", "heuristic"] = "anthropic"
    anthropic_model: str = "claude-opus-5-5"
    openai_model: str = "gpt-4.1"
    ai_effort: Literal["low", "medium", "high", "xhigh", "max"] = "high"
    ai_refusal_fallback: bool = True
    ai_chunk_chars: int = Field(default=24000, ge=4000, le=200000)
    ai_chunk_overlap_chars: int = Field(default=2500, ge=0, le=20000)

    # Transcription
    whisper_model: str = "large-v3"
    whisper_device: Literal["auto", "cpu", "cuda"] = "auto"
    whisper_compute_type: str = "auto"
    transcription_language: TranscriptionLanguage = "auto_prefer_ht"
    vad_filter: bool = True
    speaker_identification: bool = False
    auto_transcribe: bool = True

    # Clip selection
    num_clips: int = Field(default=10, ge=1, le=100)
    min_clip_seconds: float = Field(default=20.0, ge=0)
    max_clip_seconds: Optional[float] = None  # None = unlimited (default)
    importance_threshold: int = Field(default=50, ge=0, le=100)

    # Export
    export_preset: Literal["youtube_1080p", "original"] = "youtube_1080p"
    export_dir: Optional[str] = None  # None = data/exports
    video_bitrate_mbps: float = Field(default=10.0, ge=8.0, le=12.0)
    normalize_audio: bool = False
    burn_subtitles: bool = False
    subtitle_font_size: int = Field(default=48, ge=20, le=120)  # pixels at 1080p
    subtitle_position: Literal["bottom", "top"] = "bottom"
    logo_path: Optional[str] = None
    logo_position: Literal["top-right", "top-left", "bottom-right", "bottom-left"] = "top-right"
    intro_video_path: Optional[str] = None
    outro_video_path: Optional[str] = None
    channel_name: str = ""

    # Storage
    max_storage_gb: float = Field(default=200.0, ge=1)
    create_preview_proxy: bool = True


def api_key_for(provider: str) -> Optional[str]:
    if provider == "anthropic":
        return os.environ.get("ANTHROPIC_API_KEY") or None
    if provider == "openai":
        return os.environ.get("OPENAI_API_KEY") or None
    return None


API_KEY_ENV = {"anthropic": "ANTHROPIC_API_KEY", "openai": "OPENAI_API_KEY"}


def save_api_key(provider: str, key: str) -> None:
    """Persist an API key into backend/.env (never into the database)."""
    var = API_KEY_ENV[provider]
    lines: list[str] = []
    if ENV_FILE.exists():
        lines = [ln for ln in ENV_FILE.read_text().splitlines() if not ln.startswith(f"{var}=")]
    if key:
        lines.append(f"{var}={key}")
        os.environ[var] = key
    else:
        os.environ.pop(var, None)
    ENV_FILE.write_text("\n".join(lines) + ("\n" if lines else ""))
    try:
        ENV_FILE.chmod(0o600)
    except OSError:
        pass


def mask_key(key: Optional[str]) -> Optional[str]:
    if not key:
        return None
    return f"…{key[-4:]}" if len(key) > 8 else "set"
