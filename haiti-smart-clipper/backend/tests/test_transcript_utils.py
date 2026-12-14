from app.services.transcript_utils import (
    build_sentences, search_sentences, segment_is_low_confidence, subtitle_cues, text_between, to_srt,
)


def _w(start, end, word, p=0.9):
    return {"start": start, "end": end, "word": word, "probability": p}


SEGMENTS = [
    {"id": 0, "start": 0.0, "end": 4.0, "text": "Bonjou tout moun. Lapolis anonse", "avg_logprob": -0.3,
     "compression_ratio": 1.2, "language": "ht",
     "words": [_w(0.0, 0.5, " Bonjou"), _w(0.5, 0.8, " tout"), _w(0.8, 1.2, " moun."),
               _w(1.5, 2.0, " Lapolis"), _w(2.0, 2.6, " anonse")]},
    {"id": 1, "start": 2.6, "end": 6.0, "text": "yon arestasyon jodi a.", "avg_logprob": -0.4,
     "compression_ratio": 1.3, "language": "ht",
     "words": [_w(2.7, 3.0, " yon"), _w(3.0, 3.8, " arestasyon"), _w(3.8, 4.2, " jodi"), _w(4.2, 4.5, " a.")]},
    {"id": 2, "start": 9.0, "end": 11.0, "text": "Mo ki pa klè", "avg_logprob": -1.4,
     "compression_ratio": 1.1, "language": "ht",
     "words": [_w(9.0, 9.5, " Mo", 0.2), _w(9.5, 10.0, " ki", 0.3), _w(10.0, 11.0, " pa klè", 0.3)]},
]


def test_low_confidence_detection():
    assert not segment_is_low_confidence(SEGMENTS[0])
    assert segment_is_low_confidence(SEGMENTS[2])
    assert segment_is_low_confidence({"avg_logprob": -0.2, "compression_ratio": 3.0, "words": []})


def test_build_sentences_uses_word_timestamps():
    segs = [dict(s, low_confidence=segment_is_low_confidence(s)) for s in SEGMENTS]
    sents = build_sentences(segs)
    assert [s["text"] for s in sents] == ["Bonjou tout moun.", "Lapolis anonse yon arestasyon jodi a.", "Mo ki pa klè"]
    assert sents[0]["start"] == 0.0 and sents[0]["end"] == 1.2
    # A sentence spanning two Whisper segments keeps both segment ids and exact word times.
    assert sents[1]["segment_ids"] == [0, 1] and sents[1]["start"] == 1.5 and sents[1]["end"] == 4.5
    assert sents[2]["low_confidence"] is True and sents[2]["low_words"]
    assert [s["id"] for s in sents] == [0, 1, 2]


def test_long_pause_splits_unpunctuated_speech():
    seg = {"id": 0, "start": 0, "end": 10, "text": "", "words": [_w(0, 1, " premye"), _w(5, 6, " dezyèm")]}
    assert len(build_sentences([seg])) == 2


def test_srt_generation_and_clip_relative_srt():
    sents = build_sentences(SEGMENTS)
    srt = to_srt(sents)
    assert srt.startswith("1\n00:00:00,000 --> 00:00:01,200\nBonjou tout moun.")
    assert srt.count("-->") == 3
    rel = to_srt(sents, clip_start=1.5, clip_end=4.5)
    assert rel.startswith("1\n00:00:00,000 --> 00:00:03,000\nLapolis anonse yon")
    assert rel.count("-->") == 1


def test_long_sentences_split_into_readable_cues():
    long = [{"id": 0, "start": 0.0, "end": 20.0, "text": " ".join(["mo"] * 80)}]
    cues = subtitle_cues(long)
    assert len(cues) >= 3
    assert all(len(t) <= 84 and (e - s) <= 7.01 for s, e, t in cues)
    assert cues[0][0] == 0.0 and abs(cues[-1][1] - 20.0) < 0.01


def test_search_is_accent_and_case_insensitive():
    sents = build_sentences(SEGMENTS)
    assert [s["id"] for s in search_sentences(sents, "LAPOLIS arestasyon")] == [1]
    assert [s["id"] for s in search_sentences(sents, "kle")] == [2]  # matches "klè"
    assert search_sentences(sents, "   ") == []


def test_text_between():
    sents = build_sentences(SEGMENTS)
    assert text_between(sents, 1.4, 4.6) == "Lapolis anonse yon arestasyon jodi a."


def test_unpunctuated_long_speech_splits_at_segment_boundaries():
    segs = [{"id": i, "start": i * 7.0, "end": i * 7.0 + 7.0, "text": "",
             "words": [_w(i * 7.0 + k, i * 7.0 + k + 0.9, f" mo{i}{k}") for k in range(7)]} for i in range(4)]
    sents = build_sentences(segs)
    assert len(sents) == 2  # 14 s + 14 s instead of one 28 s run-on
    assert all(s["end"] - s["start"] <= 14.0 for s in sents)
