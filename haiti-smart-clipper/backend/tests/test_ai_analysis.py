"""AI response validation.

The Anthropic SDK is exercised for real with an in-process HTTP transport that plays the
role of the API, so request building, structured-output parsing and our validation are all
covered without network access or an API key.
"""

import json

import anthropic
import httpx2
import pytest

from app.config import RuntimeSettings
from app.services.analysis.pipeline import analyze_transcript
from app.services.analysis.providers import AIProviderError, AIResponseError, AnthropicProvider
from app.services.analysis.schemas import DiscoveryOutput


def _msg(payload, stop_reason="end_turn"):
    text = payload if isinstance(payload, str) else json.dumps(payload)
    return httpx2.Response(200, json={
        "id": "msg_test", "type": "message", "role": "assistant", "model": "claude-opus-5-5",
        "content": [{"type": "text", "text": text}], "stop_reason": stop_reason, "stop_sequence": None,
        "usage": {"input_tokens": 100, "output_tokens": 50}})


class FakeAPI:
    """Returns queued responses and records request bodies."""

    def __init__(self, responses):
        self.responses = list(responses)
        self.requests = []

    def __call__(self, request):
        self.requests.append(json.loads(request.content))
        return self.responses.pop(0)

    def provider(self, model="claude-opus-5-5"):
        client = anthropic.Anthropic(api_key="test-key", max_retries=0,
                                     http_client=httpx2.Client(transport=httpx2.MockTransport(self)))
        return AnthropicProvider(model, effort="high", refusal_fallback=True, client=client)


@pytest.fixture
def sents(make_sentences):
    return make_sentences([
        (0.0, 4.0, "Bonjou tout moun, byenveni."),
        (4.5, 7.0, "Pa bliye abòne nan chèn nan."),
        (8.0, 15.0, "Lapolis anonse li arete twa sispèk nan Pòtoprens."),
        (15.5, 24.0, "Pòtpawòl la di ankèt la ap kontinye."),
        (25.0, 33.0, "Minis lasante a deklare gouvènman an pral louvri senk sant sante."),
        (33.5, 40.0, "Chak sant pral gen doktè disponib."),
        (41.0, 46.0, "Mèsi paske nou te suiv nou."),
    ])


DISCOVERY = {
    "chunk_summary": "Lapolis arete twa sispèk; minis lasante anonse senk sant sante.",
    "key_entities": ["Lapolis", "Minis lasante"],
    "candidates": [
        {"start_sentence": 2, "end_sentence": 2, "title": "Arestasyon", "category": "police_statement",
         "importance": 85, "reason": "New arrests", "speakers": ["Pòtpawòl lapolis"],
         "verification_status": "attributed_claim", "is_complete_statement": False},
        {"start_sentence": 4, "end_sentence": 5, "title": "Sant sante", "category": "announcement",
         "importance": 70, "reason": "Government announcement", "speakers": [],
         "verification_status": "attributed_claim", "is_complete_statement": True},
        {"start_sentence": 40, "end_sentence": 44, "title": "Invented", "category": "other",
         "importance": 99, "reason": "hallucinated ids", "speakers": [],
         "verification_status": "opinion", "is_complete_statement": True},
    ],
    "skip_spans": [{"start_sentence": 0, "end_sentence": 1, "kind": "subscription_request",
                    "reason": "Greeting and subscribe request", "needed_for_context": False}],
}


def _refined(cid, a, b, importance, title, keep=True):
    return {"candidate_ids": [cid], "keep": keep, "start_sentence": a, "end_sentence": b, "title": title,
            "summary_ht": f"Rezime {title}", "importance": importance, "reason": "r", "category": "announcement",
            "speakers": [], "youtube_title_ht": f"YT {title}", "intro_ht": f"Intro {title}",
            "verification_status": "attributed_claim", "verification_notes": "Lapolis ki di sa.",
            "context_warning": ""}


def test_two_pass_analysis_validates_everything(sents):
    refinement = {"clips": [
        _refined(0, 2, 3, 88, "Lapolis arete twa sispèk"),   # extended to the complete statement
        _refined(1, 4, 5, 72, "Senk nouvo sant sante"),
        _refined(1, 4, 5, 40, "Duplicate", keep=False),
    ]}
    api = FakeAPI([_msg(DISCOVERY), _msg(refinement)])
    settings = RuntimeSettings(min_clip_seconds=0, importance_threshold=50, num_clips=10)
    result = analyze_transcript(sents, duration=47.0, title="Nouvèl", mode="important", topic=None,
                                settings=settings, provider=api.provider())
    clips = result["clips"]
    assert [c.meta["title"] for c in clips] == ["Lapolis arete twa sispèk", "Senk nouvo sant sante"]
    first = clips[0]
    # Timestamps are the transcript's, not the model's.
    assert first.start <= 8.0 and first.start >= 7.0
    assert first.end >= 24.0 and first.end <= 25.0
    assert first.meta["youtube_title_ht"] == "YT Lapolis arete twa sispèk"
    assert result["stats"]["candidates"] == 2  # hallucinated S40-S44 candidate dropped
    assert any(s["kind"] == "subscription_request" for s in result["skip_segments"])
    # Request shape: structured output schema, effort and refusal fallback were sent.
    body = api.requests[0]
    assert body["model"] == "claude-opus-5-5"
    assert body["output_config"]["effort"] == "high"
    assert body["output_config"]["format"]["type"] == "json_schema"
    assert body["fallbacks"] == "default"
    assert "S2" in body["messages"][0]["content"]


def test_refined_ids_outside_context_fall_back_to_discovery_bounds(sents):
    disc = dict(DISCOVERY, candidates=DISCOVERY["candidates"][:1])
    refinement = {"clips": [_refined(0, 0, 6000, 90, "bad ids")]}
    api = FakeAPI([_msg(disc), _msg(refinement)])
    result = analyze_transcript(sents, duration=47.0, title="t", mode="important", topic=None,
                                settings=RuntimeSettings(min_clip_seconds=0, importance_threshold=0),
                                provider=api.provider())
    assert len(result["clips"]) == 1
    c = result["clips"][0]
    assert (c.start_sentence, c.end_sentence) == (2, 2)


@pytest.mark.parametrize("bad", ["{not json", '{"chunk_summary": 5}', '{"candidates": "nope"}'])
def test_malformed_or_invalid_output_is_rejected(bad):
    api = FakeAPI([_msg(bad)])
    with pytest.raises(AIResponseError):
        api.provider().structured("s", "u", DiscoveryOutput)


def test_analysis_fails_after_two_invalid_responses(sents):
    api = FakeAPI([_msg("{broken"), _msg("{still broken")])
    with pytest.raises(AIResponseError):
        analyze_transcript(sents, duration=47.0, title="t", mode="important", topic=None,
                           settings=RuntimeSettings(), provider=api.provider())
    assert len(api.requests) == 2


def test_retry_once_recovers(sents):
    refinement = {"clips": [_refined(0, 2, 3, 88, "ok")]}
    disc = dict(DISCOVERY, candidates=DISCOVERY["candidates"][:1])
    api = FakeAPI([_msg("{broken"), _msg(disc), _msg(refinement)])
    result = analyze_transcript(sents, duration=47.0, title="t", mode="important", topic=None,
                                settings=RuntimeSettings(min_clip_seconds=0, importance_threshold=0),
                                provider=api.provider())
    assert result["clips"][0].meta["title"] == "ok"


def test_refusal_and_truncation_are_reported(sents):
    api = FakeAPI([_msg(DISCOVERY, stop_reason="refusal")])
    with pytest.raises(AIProviderError, match="declined"):
        api.provider().structured("s", "u", DiscoveryOutput)
    api = FakeAPI([_msg(DISCOVERY, stop_reason="max_tokens")])
    with pytest.raises(AIResponseError, match="cut off"):
        api.provider().structured("s", "u", DiscoveryOutput)


def test_auth_error_has_clear_message():
    api = FakeAPI([httpx2.Response(401, json={"type": "error", "error": {"type": "authentication_error",
                                                                          "message": "invalid x-api-key"}})])
    with pytest.raises(AIProviderError, match="API key"):
        api.provider().structured("s", "u", DiscoveryOutput)


def test_topic_mode_requires_topic(sents):
    with pytest.raises(ValueError):
        analyze_transcript(sents, duration=47.0, title="t", mode="topic", topic="  ",
                           settings=RuntimeSettings(), provider=None)


def test_heuristic_fallback_without_key(sents):
    result = analyze_transcript(sents, duration=47.0, title="t", mode="important", topic=None,
                                settings=RuntimeSettings(min_clip_seconds=0, importance_threshold=0),
                                provider=None)
    assert result["stats"]["provider"] == "heuristic"
    assert result["clips"]
    for c in result["clips"]:
        assert 0 <= c.start < c.end <= 47.0
        assert c.meta["verification_status"] == "unverified"
    kinds = {s["kind"] for s in result["skip_segments"]}
    assert "subscription_request" in kinds or "greeting" in kinds


def test_heuristic_topic_search_finds_mentions(sents):
    result = analyze_transcript(sents, duration=47.0, title="t", mode="topic", topic="lapolis",
                                settings=RuntimeSettings(min_clip_seconds=0, importance_threshold=0),
                                provider=None)
    assert result["clips"]
    assert any(c.start <= 8.0 < c.end for c in result["clips"])
