"""Real FFmpeg exports: trimming, YouTube preset, padding, merging/combining, packages, approval."""

import json
import zipfile
from pathlib import Path

import pytest

from app.services import media
from app.services.export import ExportOptions, concat_pieces, encode_piece, srt_for_ranges, target_for
from tests.conftest import wait_job, wait_video_jobs


def _frames(path: Path) -> int:
    import subprocess
    out = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0",
                          "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True)
    return int(out.stdout.strip())


def test_trim_is_frame_accurate_with_youtube_settings(landscape_video, tmp_path):
    p = media.probe(landscape_video)
    opts = ExportOptions()
    out = encode_piece(landscape_video, tmp_path / "trim.mp4", start=2.5, end=6.0,
                       target=target_for("youtube_1080p", p, 10), opts=opts, src_probe=p)
    r = media.probe(out)
    assert (r.width, r.height) == (1920, 1080)
    assert r.fps == pytest.approx(30.0)
    assert r.video_codec == "h264" and r.audio_codec == "aac"
    assert r.duration == pytest.approx(3.5, abs=0.05)
    assert _frames(out) == 105  # 3.5 s x 30 fps, exactly
    stream = next(s for s in r.raw["streams"] if s["codec_type"] == "audio")
    assert stream["sample_rate"] == "48000"
    v = next(s for s in r.raw["streams"] if s["codec_type"] == "video")
    assert v["profile"] == "High" and v["pix_fmt"] == "yuv420p"
    assert 6_000_000 < int(r.bit_rate or 0) < 14_000_000 or r.bit_rate is None


def test_vertical_video_is_padded_not_stretched(vertical_mkv, tmp_path):
    p = media.probe(vertical_mkv)
    out = encode_piece(vertical_mkv, tmp_path / "v.mp4", start=0, end=2, target=target_for("youtube_1080p", p, 10),
                       opts=ExportOptions(), src_probe=p)
    r = media.probe(out)
    assert (r.width, r.height) == (1920, 1080)
    v = next(s for s in r.raw["streams"] if s["codec_type"] == "video")
    assert v.get("sample_aspect_ratio", "1:1") in ("1:1", "0:1")
    # Pillarbox: the left and right edges of a frame are black padding.
    thumb = media.make_thumbnail(out, tmp_path / "f.jpg", at=1.0, width=1920)
    import subprocess
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(thumb), "-vf", "crop=200:1080:0:0,scale=1:1",
                          "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
    assert raw[0] < 20  # left border is black


def test_original_quality_preset_keeps_source_geometry(landscape_video, tmp_path):
    p = media.probe(landscape_video)
    out = encode_piece(landscape_video, tmp_path / "o.mp4", start=0, end=2, target=target_for("original", p, 10),
                       opts=ExportOptions(preset="original"), src_probe=p)
    r = media.probe(out)
    assert (r.width, r.height) == (1280, 720) and r.fps == pytest.approx(25.0)


def test_silent_source_gets_silent_aac_track(silent_video, tmp_path):
    p = media.probe(silent_video)
    out = encode_piece(silent_video, tmp_path / "s.mp4", start=1, end=3, target=target_for("youtube_1080p", p, 10),
                       opts=ExportOptions(), src_probe=p)
    assert media.probe(out).audio_codec == "aac"


def test_burned_subtitles_and_logo(landscape_video, tmp_path):
    p = media.probe(landscape_video)
    srt = tmp_path / "sub's.srt"  # quote in the path exercises filter escaping
    srt.write_text("1\n00:00:00,000 --> 00:00:01,500\nLapolis anonse yon arestasyon\n")
    logo = tmp_path / "logo.png"
    media.run_ffmpeg(["-f", "lavfi", "-i", "color=c=red:s=200x100", "-frames:v", "1", str(logo)])
    out = encode_piece(landscape_video, tmp_path / "sub.mp4", start=0, end=2,
                       target=target_for("youtube_1080p", p, 10),
                       opts=ExportOptions(burn_subtitles=True, logo_path=str(logo), normalize_audio=True),
                       src_probe=p, srt_path=srt)
    assert media.probe(out).duration == pytest.approx(2.0, abs=0.05)


def test_combined_concat_duration(landscape_video, tmp_path):
    p = media.probe(landscape_video)
    t = target_for("youtube_1080p", p, 10)
    a = encode_piece(landscape_video, tmp_path / "a.mp4", start=0, end=2, target=t, opts=ExportOptions(), src_probe=p)
    b = encode_piece(landscape_video, tmp_path / "b.mp4", start=5, end=8.5, target=t, opts=ExportOptions(),
                     src_probe=p)
    out = concat_pieces([a, b], tmp_path / "ab.mp4")
    assert media.probe(out).duration == pytest.approx(5.5, abs=0.1)
    assert _frames(out) == 165


def test_combined_srt_offsets(make_sentences):
    sents = make_sentences([(1.0, 2.0, "A."), (10.0, 11.0, "B.")])
    srt = srt_for_ranges(sents, [(0.5, 2.5), (9.5, 12.0)])
    assert "00:00:00,500 --> 00:00:01,500\nA." in srt
    assert "00:00:02,500 --> 00:00:03,500\nB." in srt


@pytest.fixture(scope="module")
def ready_video(client, landscape_video, tmp_path_factory):
    copy = tmp_path_factory.mktemp("exp") / "export_src.mp4"
    copy.write_bytes(landscape_video.read_bytes() + b"\x00\x00")
    with open(copy, "rb") as f:
        vid = client.post("/api/videos/upload", files=[("files", ("export_src.mp4", f, "video/mp4"))]
                          ).json()["results"][0]["video"]["id"]
    wait_video_jobs(client, vid)
    return vid


def test_clip_editing_api(client, ready_video):
    vid = ready_video
    c = client.post(f"/api/videos/{vid}/clips", json={"start": 1, "end": 9, "title": "Manyèl"}).json()
    assert c["origin"] == "manual" and c["duration"] == pytest.approx(8)
    assert client.patch(f"/api/clips/{c['id']}", json={"end": 99}).status_code == 422
    c = client.patch(f"/api/clips/{c['id']}", json={"start": 1.5, "end": 9.5, "title": "Renamed"}).json()
    assert (c["start"], c["end"], c["title"]) == (1.5, 9.5, "Renamed")
    parts = client.post(f"/api/clips/{c['id']}/split", json={"at": 5.0}).json()
    assert [(p["start"], p["end"]) for p in parts] == [(1.5, 5.0), (5.0, 9.5)]
    merged = client.post("/api/clips/merge", json={"clip_ids": [parts[1]["id"], parts[0]["id"]]}).json()
    assert (merged["start"], merged["end"]) == (1.5, 9.5)
    extra = client.post(f"/api/videos/{vid}/clips", json={"start": 10, "end": 11.5}).json()
    assert client.post(f"/api/videos/{vid}/clips/reorder", json={"clip_ids": [extra["id"], merged["id"]]}).json()["ok"]
    ordered = client.get(f"/api/videos/{vid}/clips").json()
    assert [x["id"] for x in ordered][:2] == [extra["id"], merged["id"]]
    assert client.get(f"/api/clips/{extra['id']}/thumbnail").status_code == 200
    assert client.delete(f"/api/clips/{extra['id']}").status_code == 200


def test_export_requires_manual_approval(client, ready_video):
    c = client.post(f"/api/videos/{ready_video}/clips", json={"start": 0, "end": 2}).json()
    r = client.post("/api/exports", json={"video_id": ready_video, "clip_ids": [c["id"]]})
    assert r.status_code == 422 and "approval" in r.text
    r = client.post("/api/exports", json={"video_id": ready_video, "clip_ids": [c["id"]], "approved": True})
    assert r.status_code == 422 and "permission" in r.text


def test_individual_and_combined_export_packages(client, ready_video):
    vid = ready_video
    c1 = client.post(f"/api/videos/{vid}/clips", json={"start": 1, "end": 3, "title": "Premye klip"}).json()
    c2 = client.post(f"/api/videos/{vid}/clips", json={"start": 6, "end": 9, "title": "Dezyèm klip"}).json()
    body = {"video_id": vid, "clip_ids": [c1["id"], c2["id"]], "approved": True, "permission_acknowledged": True}
    ex = client.post("/api/exports", json={**body, "kind": "individual"}).json()
    job = wait_job(client, ex["job_id"])
    assert job["status"] == "completed", job
    ex = client.get(f"/api/exports/{ex['id']}").json()
    kinds = sorted({f["kind"] for f in ex["files"]})
    assert kinds == ["credits", "intro", "metadata", "subtitles", "thumbnail", "title", "transcript", "video"]
    videos = [f for f in ex["files"] if f["kind"] == "video"]
    assert len(videos) == 2
    for f in videos:
        p = Path(ex["output_dir"]) / f["relpath"]
        r = media.probe(p)
        assert (r.width, r.height) == (1920, 1080)
    durations = sorted(media.probe(Path(ex["output_dir"]) / f["relpath"]).duration for f in videos)
    assert durations == [pytest.approx(2.0, abs=0.05), pytest.approx(3.0, abs=0.05)]
    meta = next(f for f in ex["files"] if f["kind"] == "metadata")
    m = json.loads((Path(ex["output_dir"]) / meta["relpath"]).read_text())
    assert m["export"]["width"] == 1920 and "source" in m and m["duration"] > 0
    with zipfile.ZipFile(ex["zip_path"]) as z:
        names = z.namelist()
    assert len([n for n in names if n.endswith(".mp4")]) == 2 and any(n.endswith("credits.txt") for n in names)
    dl = client.get(f"/api/exports/{ex['id']}/files/{videos[0]['relpath']}")
    assert dl.status_code == 200 and dl.headers["content-type"] == "video/mp4"
    assert client.get(f"/api/exports/{ex['id']}/files/../../etc/passwd").status_code == 404
    assert client.get(f"/api/exports/{ex['id']}/zip").status_code == 200

    combo = client.post("/api/exports", json={**body, "kind": "combined"}).json()
    job = wait_job(client, combo["job_id"])
    assert job["status"] == "completed", job
    combo = client.get(f"/api/exports/{combo['id']}").json()
    vfile = next(f for f in combo["files"] if f["kind"] == "video")
    r = media.probe(Path(combo["output_dir"]) / vfile["relpath"])
    assert r.duration == pytest.approx(5.0, abs=0.1)


def test_export_with_intro_and_outro(client, ready_video, landscape_video, tmp_path):
    intro = tmp_path / "intro.mp4"
    media.run_ffmpeg(["-f", "lavfi", "-i", "color=c=blue:s=640x480:r=24:d=1.5", "-c:v", "libx264",
                      "-pix_fmt", "yuv420p", str(intro)])  # different size/fps and no audio
    c = client.post(f"/api/videos/{ready_video}/clips", json={"start": 2, "end": 4}).json()
    ex = client.post("/api/exports", json={
        "video_id": ready_video, "clip_ids": [c["id"]], "approved": True, "permission_acknowledged": True,
        "options": {"intro_video_path": str(intro), "outro_video_path": str(intro), "burn_subtitles": True}}).json()
    job = wait_job(client, ex["job_id"])
    assert job["status"] == "completed", job
    ex = client.get(f"/api/exports/{ex['id']}").json()
    vfile = next(f for f in ex["files"] if f["kind"] == "video")
    r = media.probe(Path(ex["output_dir"]) / vfile["relpath"])
    assert r.duration == pytest.approx(5.0, abs=0.15)
    assert (r.width, r.height) == (1920, 1080)
