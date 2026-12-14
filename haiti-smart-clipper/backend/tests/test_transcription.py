"""Real Faster-Whisper transcription of spoken Haitian Creole (espeak-ng), plus caching.

Uses the ``small`` model (downloaded from Hugging Face on first run; ``tiny`` is too
unreliable on synthetic speech). Skips when the model
cannot be downloaded (offline machine).
"""

import pytest

from app.services.transcribe import choose_language
from tests.conftest import wait_job, wait_video_jobs


def test_language_choice_prefers_haitian_creole():
    assert choose_language([("ht", 0.6), ("fr", 0.3)], "auto_prefer_ht")[0] == "ht"
    assert choose_language([("fr", 0.7), ("ht", 0.02)], "auto_prefer_ht")[0] == "ht"   # Kreyòl often looks like fr
    assert choose_language([("fr", 0.97), ("ht", 0.01)], "auto_prefer_ht")[0] == "fr"  # clearly French
    assert choose_language([("en", 0.95)], "auto_prefer_ht")[0] == "en"
    assert choose_language([("la", 0.5), ("jw", 0.1)], "auto_prefer_ht")[0] == "ht"   # unknown -> Kreyòl
    assert choose_language([("fr", 0.9)], "auto")[0] == "fr"
    assert choose_language([("fr", 0.9)], "ht")[0] == "ht"
    assert choose_language([("fr", 0.9)], "multilingual")[0] is None


@pytest.fixture(scope="module")
def whisper_available():
    try:
        from app.services.transcribe import get_model
        get_model("small", "cpu", "int8")
    except Exception as e:  # noqa: BLE001
        pytest.skip(f"Whisper model unavailable: {e}")


def test_real_transcription_and_cache(client, kreyol_video, whisper_available):
    # Upload with auto-transcription on: process -> transcribe runs as a chain of background jobs.
    assert client.put("/api/settings", json={"auto_transcribe": True}).status_code == 200
    with open(kreyol_video, "rb") as f:
        vid = client.post("/api/videos/upload", files=[("files", ("kreyol.mp4", f, "video/mp4"))]
                          ).json()["results"][0]["video"]["id"]
    wait_video_jobs(client, vid, timeout=600)  # process + auto transcription
    client.put("/api/settings", json={"auto_transcribe": False})
    v = client.get(f"/api/videos/{vid}").json()
    assert v["has_transcript"], v
    tr = client.get(f"/api/videos/{vid}/transcript").json()
    sents = tr["sentences"]
    assert len(sents) >= 4
    assert tr["language"] == "ht"
    # Real timestamps: increasing, inside the media, and the first speech is near the start.
    assert sents[0]["start"] < 2.0
    assert all(a["end"] <= b["start"] + 0.05 for a, b in zip(sents, sents[1:]))
    assert sents[-1]["end"] <= v["duration"] + 0.05
    seg = client.get(f"/api/videos/{vid}/transcript?include_segments=true").json()["segments"]
    assert seg and seg[0]["words"] and "probability" in seg[0]["words"][0]
    # Speech gaps in the sample (≈42.8-49.3 s silence) contain no sentence midpoints.
    assert not any(43.5 < (s["start"] + s["end"]) / 2 < 48.5 for s in sents)

    srt = client.get(f"/api/videos/{vid}/transcript/srt")
    assert srt.status_code == 200 and "-->" in srt.text

    # Edit a sentence.
    r = client.patch(f"/api/videos/{vid}/transcript/sentences/0", json={"text": "Bonjou tout moun."})
    assert r.json()["edited"] is True
    assert client.get(f"/api/videos/{vid}/transcript/search?q=bonjou").json()["count"] >= 1

    # Second transcription of the same file is served from the cache.
    jid = client.post(f"/api/videos/{vid}/transcribe", json={}).json()["job_id"]
    job = wait_job(client, jid)
    assert job["status"] == "completed" and job["result"]["cached"] is True

    # Analysis without an API key uses the labelled local fallback and produces valid clips.
    jid = client.post(f"/api/videos/{vid}/analyze", json={"mode": "important", "importance_threshold": 0}).json()["job_id"]
    job = wait_job(client, jid)
    assert job["status"] == "completed", job
    assert job["result"]["provider"] == "heuristic"
    clips = client.get(f"/api/videos/{vid}/clips").json()
    assert clips
    for c in clips:
        assert 0 <= c["start"] < c["end"] <= v["duration"] + 0.01
        assert c["origin"] == "heuristic" and c["transcript_text"]
