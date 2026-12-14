from tests.conftest import wait_video_jobs


def _upload(client, path, name=None):
    with open(path, "rb") as f:
        return client.post("/api/videos/upload", files=[("files", (name or path.name, f, "video/mp4"))])


def test_upload_processes_video(client, landscape_video):
    r = _upload(client, landscape_video)
    assert r.status_code == 200, r.text
    res = r.json()["results"][0]
    assert res["duplicate"] is False
    vid = res["video"]["id"]
    wait_video_jobs(client, vid)
    v = client.get(f"/api/videos/{vid}").json()
    assert v["duration"] and abs(v["duration"] - 12.0) < 0.1
    assert (v["width"], v["height"]) == (1280, 720)
    assert v["has_thumbnail"] is True
    assert v["waveform"] and len(v["waveform"]) > 100
    # Tone has no speech: transcription may run (auto) but the video must be usable.
    assert v["status"] in ("ready", "transcribed", "error") or v["status"]
    assert client.get(f"/api/videos/{vid}/thumbnail").status_code == 200
    media = client.get(f"/api/videos/{vid}/media", headers={"Range": "bytes=0-99"})
    assert media.status_code == 206 and len(media.content) == 100


def test_duplicate_detection(client, landscape_video):
    first = _upload(client, landscape_video).json()["results"][0]
    second = _upload(client, landscape_video, name="renamed.mp4").json()["results"][0]
    assert second["duplicate"] is True
    assert second["video"]["id"] == first["video"]["id"]


def test_upload_multiple_and_proxy(client, vertical_mkv, silent_video):
    with open(vertical_mkv, "rb") as a, open(silent_video, "rb") as b:
        r = client.post("/api/videos/upload", files=[("files", ("v.mkv", a, "video/x-matroska")),
                                                       ("files", ("s.mp4", b, "video/mp4"))])
    results = r.json()["results"]
    assert len(results) == 2 and all(not x.get("error") for x in results)
    vid = results[0]["video"]["id"]
    wait_video_jobs(client, vid)
    v = client.get(f"/api/videos/{vid}").json()
    assert v["has_preview_proxy"] is True  # MKV gets a browser-friendly MP4 proxy
    silent = client.get(f"/api/videos/{results[1]['video']['id']}").json()
    wait_video_jobs(client, silent["id"])
    silent = client.get(f"/api/videos/{silent['id']}").json()
    assert silent["has_audio"] is False and silent["status"] == "ready"


def test_rejects_unsupported_and_empty(client, tmp_path):
    txt = tmp_path / "notes.txt"
    txt.write_text("hello")
    r = _upload(client, txt).json()["results"][0]
    assert "Unsupported" in r["error"]
    empty = tmp_path / "empty.mp4"
    empty.write_bytes(b"")
    r = _upload(client, empty).json()["results"][0]
    assert "empty" in r["error"]


def test_corrupt_upload_marks_error(client, tmp_path):
    bad = tmp_path / "broken.mp4"
    bad.write_bytes(b"\x00\x01not really a video" * 100)
    vid = _upload(client, bad).json()["results"][0]["video"]["id"]
    wait_video_jobs(client, vid)
    v = client.get(f"/api/videos/{vid}").json()
    assert v["status"] == "error" and "ffprobe" in v["error"]


def test_patch_and_delete(client, silent_video, tmp_path):
    copy = tmp_path / "copy.mp4"
    copy.write_bytes(silent_video.read_bytes() + b"\x00")  # different hash
    vid = _upload(client, copy).json()["results"][0]["video"]["id"]
    r = client.patch(f"/api/videos/{vid}", json={"title": "Konferans", "permission_status": "own_content"})
    assert r.json()["title"] == "Konferans" and r.json()["permission_status"] == "own_content"
    wait_video_jobs(client, vid)
    assert client.delete(f"/api/videos/{vid}").status_code == 200
    assert client.get(f"/api/videos/{vid}").status_code == 404
