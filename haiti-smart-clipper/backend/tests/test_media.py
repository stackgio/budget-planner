import pytest

from app.services import media


def test_probe_landscape(landscape_video):
    p = media.probe(landscape_video)
    assert p.duration == pytest.approx(12.0, abs=0.1)
    assert (p.width, p.height) == (1280, 720)
    assert p.fps == pytest.approx(25.0)
    assert p.video_codec == "h264" and p.audio_codec == "aac"
    assert p.has_video and p.has_audio
    assert not media.needs_browser_proxy(landscape_video, p)


def test_probe_vertical_mkv_needs_proxy(vertical_mkv):
    p = media.probe(vertical_mkv)
    assert (p.width, p.height) == (720, 1280)
    assert p.audio_codec == "opus"
    assert media.needs_browser_proxy(vertical_mkv, p)  # .mkv container


def test_probe_silent(silent_video):
    p = media.probe(silent_video)
    assert p.has_video and not p.has_audio


def test_probe_rejects_non_media(tmp_path):
    bad = tmp_path / "fake.mp4"
    bad.write_text("this is not a video")
    with pytest.raises(media.MediaError):
        media.probe(bad)


def test_thumbnail_and_waveform(landscape_video, tmp_path):
    thumb = media.make_thumbnail(landscape_video, tmp_path / "t.jpg", at=2.0, width=320)
    p = media.probe(thumb)
    assert p.width == 320
    peaks = media.waveform_peaks(landscape_video, buckets=200)
    assert 150 <= len(peaks) <= 260
    assert max(peaks) == 1.0 and sorted(peaks)[len(peaks) // 2] > 0.9  # constant tone


def test_extract_audio_and_sha(landscape_video, tmp_path):
    wav = media.extract_audio_wav(landscape_video, tmp_path / "a.wav")
    p = media.probe(wav)
    assert p.audio_codec == "pcm_s16le" and p.duration == pytest.approx(12.0, abs=0.1)
    assert media.sha256_file(landscape_video) == media.sha256_file(landscape_video)


def test_ffmpeg_cancellation(landscape_video, tmp_path):
    calls = {"n": 0}

    def cancel():
        calls["n"] += 1
        return calls["n"] > 2

    with pytest.raises(media.Cancelled):
        media.run_ffmpeg(["-re", "-i", str(landscape_video), "-f", "null", "-"], duration=12, should_cancel=cancel)
