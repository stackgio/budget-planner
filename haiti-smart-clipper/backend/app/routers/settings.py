from __future__ import annotations

import shutil
import uuid
from pathlib import Path
from typing import Any, Literal

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import ValidationError
from sqlalchemy.orm import Session

from ..config import API_KEY_ENV, RuntimeSettings, api_key_for, env, mask_key, save_api_key
from ..db import get_db
from ..schemas import ApiKeyIn
from ..services import media
from ..services.storage import cleanup_tmp, usage_bytes
from ..settings_store import load_settings, save_settings

router = APIRouter(prefix="/api", tags=["settings"])

WHISPER_MODELS = ["tiny", "base", "small", "medium", "large-v2", "large-v3", "large-v3-turbo", "distil-large-v3"]
ANTHROPIC_MODELS = ["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5", "claude-fable-5-2"]
OPENAI_MODELS = ["gpt-4.1", "gpt-4.1-mini", "gpt-4o", "o4-mini"]


def _system_info() -> dict[str, Any]:
    cuda = 0
    try:
        import ctranslate2

        cuda = ctranslate2.get_cuda_device_count()
    except Exception:  # noqa: BLE001
        pass
    bins = media.check_binaries()
    return {
        "ffmpeg": bins["ffmpeg"], "ffprobe": bins["ffprobe"], "cuda_devices": cuda,
        "storage_used_bytes": usage_bytes(), "data_dir": str(env.data_dir),
        "disk_free_bytes": shutil.disk_usage(env.data_dir).free,
    }


@router.get("/settings")
def get_settings(db: Session = Depends(get_db)):
    s = load_settings(db)
    return {
        "settings": s.model_dump(),
        "api_keys": {p: {"configured": bool(api_key_for(p)), "hint": mask_key(api_key_for(p)), "env_var": var}
                     for p, var in API_KEY_ENV.items()},
        "options": {"whisper_models": WHISPER_MODELS, "anthropic_models": ANTHROPIC_MODELS,
                    "openai_models": OPENAI_MODELS},
        "system": _system_info(),
    }


@router.put("/settings")
def put_settings(body: dict[str, Any], db: Session = Depends(get_db)):
    unknown = set(body) - set(RuntimeSettings.model_fields)
    if unknown:
        raise HTTPException(422, f"Unknown settings: {sorted(unknown)}")
    if body.get("export_dir"):
        p = Path(body["export_dir"]).expanduser()
        try:
            p.mkdir(parents=True, exist_ok=True)
        except OSError as e:
            raise HTTPException(422, f"Export directory is not writable: {e}") from e
    try:
        s = save_settings(body, db)
    except ValidationError as e:
        raise HTTPException(422, e.errors(include_url=False, include_context=False)) from e
    return {"settings": s.model_dump()}


@router.put("/settings/api-key")
def put_api_key(body: ApiKeyIn):
    save_api_key(body.provider, body.key.strip())
    return {"provider": body.provider, "configured": bool(body.key.strip()), "hint": mask_key(body.key.strip())}


@router.post("/settings/test-ai")
def test_ai(db: Session = Depends(get_db)):
    from pydantic import BaseModel

    from ..services.analysis.providers import AIProviderError, build_provider

    class Ping(BaseModel):
        reply: str

    s = load_settings(db)
    provider = build_provider(s)
    if provider is None:
        raise HTTPException(422, f"No API key configured for {s.ai_provider}.")
    try:
        out = provider.structured("Reply briefly.", "Say 'bonjou' in Haitian Creole as JSON {reply}.", Ping,
                                  max_tokens=2000)
    except AIProviderError as e:
        raise HTTPException(502, str(e)) from e
    return {"ok": True, "provider": provider.name, "model": provider.model, "reply": out.reply}


ASSET_KINDS = {"logo": ({".png", ".jpg", ".jpeg", ".webp"}, "logo_path"),
               "intro": ({".mp4", ".mov", ".mkv", ".webm"}, "intro_video_path"),
               "outro": ({".mp4", ".mov", ".mkv", ".webm"}, "outro_video_path")}


@router.post("/settings/assets/{kind}")
async def upload_asset(kind: Literal["logo", "intro", "outro"], file: UploadFile = File(...),
                       db: Session = Depends(get_db)):
    exts, key = ASSET_KINDS[kind]
    ext = Path(file.filename or "").suffix.lower()
    if ext not in exts:
        raise HTTPException(422, f"Unsupported {kind} file type {ext}")
    env.assets_dir.mkdir(parents=True, exist_ok=True)
    dest = env.assets_dir / f"{kind}_{uuid.uuid4().hex[:8]}{ext}"
    with open(dest, "wb") as out:
        while chunk := await file.read(4 * 1024 * 1024):
            out.write(chunk)
    try:
        media.probe(dest)
    except media.MediaError as e:
        dest.unlink(missing_ok=True)
        raise HTTPException(422, f"Could not read {kind}: {e}") from e
    s = save_settings({key: str(dest)}, db)
    return {"settings": s.model_dump()}


@router.delete("/settings/assets/{kind}")
def remove_asset(kind: Literal["logo", "intro", "outro"], db: Session = Depends(get_db)):
    _, key = ASSET_KINDS[kind]
    s = save_settings({key: None}, db)
    return {"settings": s.model_dump()}


@router.post("/maintenance/cleanup")
def cleanup():
    return {"removed": cleanup_tmp(max_age_hours=0)}


@router.get("/health")
def health():
    return {"ok": True, **_system_info()}
