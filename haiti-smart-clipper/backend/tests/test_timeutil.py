import pytest

from app.services.timeutil import format_short, format_srt_timestamp, format_timestamp, parse_timestamp


@pytest.mark.parametrize("text,expected", [
    ("00:00:05.250", 5.25),
    ("01:02:03", 3723.0),
    ("2:03", 123.0),
    ("00:01:02,500", 62.5),
    ("12.75", 12.75),
    ("3:00:00.1", 10800.1),
    (42, 42.0),
    (1.5, 1.5),
])
def test_parse_valid(text, expected):
    assert parse_timestamp(text) == pytest.approx(expected)


@pytest.mark.parametrize("bad", ["", "abc", "1:60", "00:61:00", "-5", -1, "1:2:3:4", float("nan"), True])
def test_parse_invalid(bad):
    with pytest.raises(ValueError):
        parse_timestamp(bad)


def test_format_roundtrip():
    for secs in (0, 0.001, 59.999, 61.5, 3599.5, 7322.125):
        assert parse_timestamp(format_timestamp(secs)) == pytest.approx(secs, abs=0.001)
    assert format_srt_timestamp(62.5) == "00:01:02,500"
    assert format_timestamp(-3) == "00:00:00.000"
    assert format_short(75) == "1:15"
    assert format_short(3725) == "1:02:05"
