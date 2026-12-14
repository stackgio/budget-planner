"""Haiti Smart Clipper — FastAPI application."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import env
from .db import init_engine
from .routers import clips, exports, jobs, settings, transcripts, videos
from .services import pipeline  # noqa: F401  (registers job handlers)
from .services.jobs import recover_interrupted_jobs, runner
from .services.storage import cleanup_tmp

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("hsc")


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_engine()
    removed = cleanup_tmp()
    recovered = recover_interrupted_jobs()
    if recovered:
        log.info("re-queued %d interrupted job(s): %s", len(recovered), recovered)
    if removed:
        log.info("removed %d stale temp file(s)", removed)
    runner.start()
    yield
    runner.stop()


def create_app() -> FastAPI:
    app = FastAPI(title="Haiti Smart Clipper", version="0.1.0", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[o.strip() for o in env.cors_origins.split(",") if o.strip()],
        allow_credentials=True, allow_methods=["*"], allow_headers=["*"],
    )
    for r in (videos.router, transcripts.router, clips.router, exports.router, jobs.router, settings.router):
        app.include_router(r)
    return app


app = create_app()
