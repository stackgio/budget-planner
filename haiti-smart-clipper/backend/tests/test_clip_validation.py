import pytest

from app.services.analysis.validation import (
    ClipValidationError, ProposedClip, enforce_durations, finalize, ids_to_times, validate_ids,
    validate_manual_range,
)


@pytest.fixture
def sents(make_sentences):
    # 10 sentences, 5 s each with 1 s gaps: S0 0-5, S1 6-11, ... S9 54-59.
    return make_sentences([(i * 6.0, i * 6.0 + 5.0, f"Fraz {i}.") for i in range(10)])


def test_validate_ids(sents):
    assert validate_ids(2, 4, len(sents)) == (2, 4)
    assert validate_ids(4, 2, len(sents)) == (2, 4)  # reversed ids are swapped
    with pytest.raises(ClipValidationError):
        validate_ids(3, 99, len(sents))  # invented sentence id
    with pytest.raises(ClipValidationError):
        validate_ids(-1, 2, len(sents))
    with pytest.raises(ClipValidationError):
        validate_ids(1, 8, len(sents), allowed=(0, 5))  # outside the context the model saw
    with pytest.raises(ClipValidationError):
        validate_ids("x", 2, len(sents))


def test_times_come_from_transcript_and_never_cut_speech(sents):
    start, end = ids_to_times(sents, 2, 3, duration=60.0)
    # S2 starts at 12.0, S3 ends at 23.0; small lead-in/out stays inside the gaps.
    assert 11.0 <= start <= 12.0 and 23.0 <= end <= 24.0
    assert start >= sents[1]["end"] and end <= sents[4]["start"]
    s0, e9 = ids_to_times(sents, 0, 9, duration=59.2)
    assert s0 == 0.0 and e9 == 59.2  # clamped to the media duration


def test_minimum_duration_adds_whole_sentences(sents):
    c = enforce_durations(ProposedClip(4, 4), sents, 60.0, min_seconds=15, max_seconds=None)
    assert c.end_sentence - c.start_sentence >= 2
    assert c.end - c.start >= 15
    assert c.start <= sents[c.start_sentence]["start"] and c.end >= sents[c.end_sentence]["end"]


def test_optional_maximum_trims_at_sentence_boundary(sents):
    c = enforce_durations(ProposedClip(0, 9), sents, 60.0, min_seconds=0, max_seconds=20)
    assert c.end_sentence == 2  # S0..S2 = 17 s; adding S3 would exceed 20 s
    assert c.end <= sents[3]["start"]
    assert c.warnings and "maximum" in c.warnings[0]


def test_no_maximum_by_default_keeps_long_statements(sents):
    c = enforce_durations(ProposedClip(0, 9), sents, 60.0, min_seconds=20, max_seconds=None)
    assert c.duration > 55


def test_dedupe_and_merge(sents):
    clips = [
        ProposedClip(2, 4, 80, meta={"title": "A"}),
        ProposedClip(2, 4, 60, meta={"title": "A duplicate"}),
        ProposedClip(4, 6, 70, meta={"title": "B overlaps A"}),
        ProposedClip(8, 9, 50, meta={"title": "C"}),
    ]
    out = finalize(clips, sents, 60.0, min_seconds=0, max_seconds=None)
    assert [c.meta["title"] for c in out] == ["A", "C"]
    assert (out[0].start_sentence, out[0].end_sentence) == (2, 6)  # merged with B
    assert all(0 <= c.start < c.end <= 60.0 for c in out)


def test_importance_is_clamped(sents):
    out = finalize([ProposedClip(1, 1, 250), ProposedClip(5, 5, -3)], sents, 60.0, min_seconds=0, max_seconds=None)
    assert sorted(c.importance for c in out) == [0, 100]


def test_manual_range_validation():
    assert validate_manual_range(1.0, 5.0, 10.0) == (1.0, 5.0)
    assert validate_manual_range(1.0, 10.02, 10.0) == (1.0, 10.0)
    for bad in [(-1, 3), (5, 4), (2, 12), (3, 3.05)]:
        with pytest.raises(ClipValidationError):
            validate_manual_range(*bad, 10.0)
