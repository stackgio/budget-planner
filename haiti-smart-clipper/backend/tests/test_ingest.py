import pytest

from app.services.ingest import IngestError, classify_url, friendly_error


@pytest.mark.parametrize("url,platform", [
    ("https://www.youtube.com/watch?v=abc", "youtube"),
    ("https://youtu.be/abc", "youtube"),
    ("https://www.youtube.com/live/abc", "youtube"),
    ("https://www.facebook.com/watch/?v=1", "facebook"),
    ("https://fb.watch/xyz", "facebook"),
    ("https://www.tiktok.com/@user/video/1", "tiktok"),
])
def test_classify_supported(url, platform):
    assert classify_url(url) == platform


@pytest.mark.parametrize("url", ["ftp://youtube.com/x", "not a url", "https://example.com/video.mp4",
                                 "https://youtube.com.evil.example/x"])
def test_classify_rejects_with_manual_upload_hint(url):
    with pytest.raises(IngestError, match="manual upload"):
        classify_url(url)


def test_friendly_errors():
    assert "login" in friendly_error("ERROR: Sign in to confirm your age").lower()
    assert "livestream" in friendly_error("ERROR: This live event will begin in 3 hours").lower()
    assert "manual upload" in friendly_error("weird failure")


def test_url_api_rejects_unsupported(client):
    r = client.post("/api/videos/url", json={"url": "https://example.com/a.mp4"})
    assert r.status_code == 422 and "manual upload" in r.json()["detail"]


def test_url_import_failure_is_reported(client):
    """A supported-looking link that cannot be fetched ends in a clear, actionable error."""
    from tests.conftest import wait_video_jobs

    r = client.post("/api/videos/url", json={"url": "https://www.youtube.com/watch?v=invalid-id-000"}).json()
    vid = r["video"]["id"]
    wait_video_jobs(client, vid, timeout=180)
    v = client.get(f"/api/videos/{vid}").json()
    assert v["status"] == "error"
    assert "manual upload" in v["error"]
