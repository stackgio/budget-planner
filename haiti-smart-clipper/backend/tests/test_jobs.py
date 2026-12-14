"""Persistent job lifecycle: failure, cancellation, retry and recovery after a crash."""

import threading
import time

import pytest

from app.db import session_scope
from app.models import Job
from app.services import jobs
from app.services.media import Cancelled


@jobs.register("test_ok")
def _ok(ctx, params):
    ctx.progress(0.5, "half")
    return {"value": params.get("value", 1)}


@jobs.register("test_fail")
def _fail(ctx, params):
    raise RuntimeError("boom")


@jobs.register("test_slow")
def _slow(ctx, params):
    for _ in range(200):
        ctx.check_cancel()
        time.sleep(0.02)
    return {}


def _new(job_type, status="queued", **kw):
    with session_scope() as s:
        j = Job(type=job_type, status=status, params=kw.pop("params", {}), **kw)
        s.add(j)
        s.flush()
        return j.id


def _get(job_id):
    with session_scope() as s:
        j = s.get(Job, job_id)
        return {c: getattr(j, c) for c in ("status", "progress", "error", "attempts", "result", "stage",
                                           "max_attempts")}


def test_success_and_failure():
    ok = _new("test_ok", params={"value": 7})
    assert jobs.execute_job(ok) == "completed"
    j = _get(ok)
    assert j["progress"] == 1.0 and j["result"] == {"value": 7} and j["attempts"] == 1
    bad = _new("test_fail")
    assert jobs.execute_job(bad) == "failed"
    assert "boom" in _get(bad)["error"]


def test_cancel_running_job():
    jid = _new("test_slow")
    ev = threading.Event()
    t = threading.Thread(target=jobs.execute_job, args=(jid, ev))
    t.start()
    time.sleep(0.1)
    with session_scope() as s:
        s.get(Job, jid).cancel_requested = True
    t.join(timeout=10)
    assert _get(jid)["status"] == "cancelled"


def test_cancel_queued_job():
    jid = _new("test_ok")
    assert jobs.cancel(jid) == "cancelled"
    assert jobs.execute_job(jid) == "cancelled"  # not executed


def test_recovery_after_crash_requeues_running_jobs():
    # Simulate a crash: jobs left in "running" by a dead process.
    fresh = _new("test_ok", status="running", attempts=1, max_attempts=3)
    exhausted = _new("test_ok", status="running", attempts=3, max_attempts=3)
    cancelling = _new("test_ok", status="running", attempts=1, cancel_requested=True)
    recovered = jobs.recover_interrupted_jobs()
    assert fresh in recovered
    assert _get(fresh)["status"] == "queued"
    assert _get(exhausted)["status"] == "failed" and "Retry" in _get(exhausted)["error"]
    assert _get(cancelling)["status"] == "cancelled"
    # The recovered job then runs to completion.
    assert jobs.execute_job(fresh) == "completed"
    assert _get(fresh)["attempts"] == 2


def test_retry_failed_job():
    bad = _new("test_fail", max_attempts=1)
    jobs.execute_job(bad)
    jobs.retry(bad)
    j = _get(bad)
    assert j["status"] == "queued" and j["error"] is None and j["max_attempts"] >= 2
    with pytest.raises(ValueError):
        ok = _new("test_ok")
        jobs.retry(ok)  # queued jobs cannot be retried


def test_scheduler_runs_jobs_in_background(client):
    jid = jobs.enqueue("test_ok", params={"value": 3})
    deadline = time.time() + 10
    while time.time() < deadline and _get(jid)["status"] != "completed":
        time.sleep(0.1)
    assert _get(jid)["status"] == "completed"
    r = client.get(f"/api/jobs/{jid}").json()
    assert r["result"] == {"value": 3}


def test_api_cancel_and_retry(client):
    jid = jobs.enqueue("test_slow")
    time.sleep(0.3)
    assert client.post(f"/api/jobs/{jid}/cancel").status_code == 200
    deadline = time.time() + 10
    while time.time() < deadline and _get(jid)["status"] not in ("cancelled",):
        time.sleep(0.1)
    assert _get(jid)["status"] == "cancelled"
    assert client.post(f"/api/jobs/{jid}/retry").json()["status"] == "queued"
    assert client.post("/api/jobs/999999/cancel").status_code == 404


def test_cancelled_exception_type():
    assert issubclass(Cancelled, RuntimeError)
