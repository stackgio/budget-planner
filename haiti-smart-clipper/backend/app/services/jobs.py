"""Persistent background jobs stored in SQLite.

* Jobs survive restarts: on startup, jobs left "running" by a crash are re-queued
  (up to ``max_attempts``) or marked failed.
* Progress/stage are written to the DB so the UI can poll them.
* Cancellation is cooperative: handlers call ``ctx.check_cancel()`` and pass
  ``ctx.should_cancel`` to ffmpeg so running processes are killed.
"""

from __future__ import annotations

import logging
import threading
import time
import traceback
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from typing import Any, Callable, Optional

from sqlalchemy import select

from ..config import env
from ..db import session_scope
from ..models import Job
from .media import Cancelled

log = logging.getLogger("hsc.jobs")

Handler = Callable[["JobContext", dict[str, Any]], Optional[dict[str, Any]]]
HANDLERS: dict[str, Handler] = {}

# Jobs of these types run one at a time (CPU/GPU heavy).
EXCLUSIVE_TYPES = {"transcribe": 1, "export": 1, "process": 2, "ingest_url": 2, "analyze": 2}


def register(job_type: str):
    def deco(fn: Handler) -> Handler:
        HANDLERS[job_type] = fn
        return fn
    return deco


class JobContext:
    def __init__(self, job_id: int, cancel_event: threading.Event):
        self.job_id = job_id
        self._cancel_event = cancel_event
        self._last_write = 0.0
        self._last_cancel_check = 0.0
        self.video_id: Optional[int] = None

    def progress(self, value: float, stage: Optional[str] = None, *, force: bool = False) -> None:
        now = time.monotonic()
        if not force and now - self._last_write < 0.5 and stage is None:
            return
        self._last_write = now
        with session_scope() as s:
            job = s.get(Job, self.job_id)
            if job is None:
                return
            job.progress = float(max(0.0, min(1.0, value)))
            if stage is not None:
                job.stage = stage
            if job.cancel_requested:
                self._cancel_event.set()

    def should_cancel(self) -> bool:
        if self._cancel_event.is_set():
            return True
        now = time.monotonic()
        if now - self._last_cancel_check > 1.0:
            self._last_cancel_check = now
            with session_scope() as s:
                job = s.get(Job, self.job_id)
                if job is not None and job.cancel_requested:
                    self._cancel_event.set()
        return self._cancel_event.is_set()

    def check_cancel(self) -> None:
        if self.should_cancel():
            raise Cancelled("cancelled by user")

    def sub(self, start: float, end: float, stage: Optional[str] = None) -> Callable[[float], None]:
        """Return a progress callback mapping 0..1 into [start, end] of the job."""
        if stage:
            self.progress(start, stage, force=True)

        def cb(p: float) -> None:
            self.progress(start + (end - start) * p)
        return cb


def _now() -> datetime:
    return datetime.now(timezone.utc)


def enqueue(job_type: str, *, video_id: Optional[int] = None, params: Optional[dict] = None,
            max_attempts: int = 3) -> int:
    if job_type not in HANDLERS:
        raise ValueError(f"unknown job type {job_type}")
    with session_scope() as s:
        job = Job(type=job_type, video_id=video_id, params=params or {}, status="queued",
                  stage="Queued", max_attempts=max_attempts)
        s.add(job)
        s.flush()
        job_id = job.id
    runner.wake()
    return job_id


def cancel(job_id: int) -> str:
    with session_scope() as s:
        job = s.get(Job, job_id)
        if job is None:
            raise KeyError(job_id)
        if job.status == "queued":
            job.status = "cancelled"
            job.stage = "Cancelled"
            job.finished_at = _now()
        elif job.status == "running":
            job.cancel_requested = True
            job.stage = "Cancelling…"
            ev = runner.cancel_events.get(job_id)
            if ev:
                ev.set()
        return job.status


def retry(job_id: int) -> None:
    with session_scope() as s:
        job = s.get(Job, job_id)
        if job is None:
            raise KeyError(job_id)
        if job.status not in ("failed", "cancelled"):
            raise ValueError(f"job is {job.status}; only failed or cancelled jobs can be retried")
        job.status = "queued"
        job.stage = "Queued (retry)"
        job.progress = 0.0
        job.error = None
        job.cancel_requested = False
        job.finished_at = None
        if job.attempts >= job.max_attempts:
            job.max_attempts = job.attempts + 1
    runner.wake()


def recover_interrupted_jobs() -> list[int]:
    """Called at startup: re-queue jobs a crash/restart left in 'running'."""
    recovered: list[int] = []
    with session_scope() as s:
        for job in s.scalars(select(Job).where(Job.status == "running")):
            if job.cancel_requested:
                job.status = "cancelled"
                job.stage = "Cancelled (interrupted)"
                job.finished_at = _now()
            elif job.attempts < job.max_attempts:
                job.status = "queued"
                job.stage = "Re-queued after interrupted run"
                job.progress = 0.0
                recovered.append(job.id)
            else:
                job.status = "failed"
                job.error = "Interrupted by a restart and no attempts remain. Use Retry."
                job.finished_at = _now()
    return recovered


def execute_job(job_id: int, cancel_event: Optional[threading.Event] = None) -> str:
    """Run one job synchronously in the current thread. Returns the final status."""
    cancel_event = cancel_event or threading.Event()
    with session_scope() as s:
        job = s.get(Job, job_id)
        if job is None or job.status not in ("queued", "running"):
            return job.status if job else "missing"
        job.status = "running"
        job.attempts += 1
        job.started_at = _now()
        job.stage = "Starting…"
        job_type, params, video_id = job.type, dict(job.params or {}), job.video_id
    ctx = JobContext(job_id, cancel_event)
    ctx.video_id = video_id
    handler = HANDLERS[job_type]
    status, error, result = "completed", None, {}
    try:
        result = handler(ctx, params) or {}
    except Cancelled:
        status = "cancelled"
    except Exception as e:  # noqa: BLE001
        status = "failed"
        error = f"{type(e).__name__}: {e}"
        log.error("job %s (%s) failed: %s", job_id, job_type, traceback.format_exc())
    with session_scope() as s:
        job = s.get(Job, job_id)
        job.status = status
        job.finished_at = _now()
        job.error = error
        job.result = result
        if status == "completed":
            job.progress = 1.0
            job.stage = "Done"
        elif status == "cancelled":
            job.stage = "Cancelled"
        else:
            job.stage = "Failed"
    # Let handlers react (e.g. mark the video errored) through an optional hook.
    hook = FINISH_HOOKS.get(job_type)
    if hook:
        try:
            hook(job_id, status, error, params, video_id)
        except Exception:  # noqa: BLE001
            log.exception("finish hook failed")
    return status


FINISH_HOOKS: dict[str, Callable[[int, str, Optional[str], dict, Optional[int]], None]] = {}


class Runner:
    def __init__(self) -> None:
        self.cancel_events: dict[int, threading.Event] = {}
        self._wake = threading.Event()
        self._stop = threading.Event()
        self._running: dict[int, str] = {}
        self._lock = threading.Lock()
        self._thread: Optional[threading.Thread] = None
        self._pool: Optional[ThreadPoolExecutor] = None

    def start(self) -> None:
        if self._thread and self._thread.is_alive():
            return
        self._stop.clear()
        self._pool = ThreadPoolExecutor(max_workers=max(2, env.worker_threads + 1), thread_name_prefix="hsc-job")
        self._thread = threading.Thread(target=self._loop, name="hsc-scheduler", daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._stop.set()
        self._wake.set()
        for ev in self.cancel_events.values():
            ev.set()
        if self._pool:
            self._pool.shutdown(wait=False, cancel_futures=True)

    def wake(self) -> None:
        self._wake.set()

    def _slots_free(self, job_type: str) -> bool:
        limit = EXCLUSIVE_TYPES.get(job_type, 2)
        return sum(1 for t in self._running.values() if t == job_type) < limit and len(self._running) < env.worker_threads + 1

    def _loop(self) -> None:
        while not self._stop.is_set():
            self._wake.wait(timeout=1.0)
            self._wake.clear()
            try:
                self._dispatch()
            except Exception:  # noqa: BLE001
                log.exception("scheduler error")

    def _dispatch(self) -> None:
        with session_scope() as s:
            queued = list(s.scalars(select(Job).where(Job.status == "queued").order_by(Job.id)))
            candidates = [(j.id, j.type) for j in queued]
        for job_id, job_type in candidates:
            with self._lock:
                if job_id in self._running or not self._slots_free(job_type):
                    continue
                self._running[job_id] = job_type
                ev = threading.Event()
                self.cancel_events[job_id] = ev
            assert self._pool is not None
            self._pool.submit(self._run, job_id, ev)

    def _run(self, job_id: int, ev: threading.Event) -> None:
        try:
            execute_job(job_id, ev)
        finally:
            with self._lock:
                self._running.pop(job_id, None)
                self.cancel_events.pop(job_id, None)
            self.wake()


runner = Runner()
