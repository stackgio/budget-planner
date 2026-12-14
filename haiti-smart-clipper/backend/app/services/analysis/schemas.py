"""Structured-output schemas for the AI passes.

The model never returns timestamps: it references transcript sentence IDs
(``S12``) and the backend maps them to real Whisper timestamps. That makes
invented timestamps impossible by construction.

Numeric ranges are validated/clamped in code (validation.py) rather than in the
JSON schema, so the schemas stay compatible with strict structured outputs.
"""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

Category = Literal[
    "breaking_news", "announcement", "political_declaration", "police_statement", "interview",
    "eyewitness_account", "revelation", "new_development", "explanation", "question_answer",
    "statement", "emotional_newsworthy", "other",
]

Verification = Literal["confirmed_fact", "attributed_claim", "opinion", "unverified_allegation", "mixed"]

SkipKind = Literal[
    "greeting", "subscription_request", "advertisement", "sponsorship", "music_break",
    "unrelated_conversation", "repetition", "silence", "technical_interruption",
]

CATEGORY_LABELS_HT = {
    "breaking_news": "Nouvèl cho",
    "announcement": "Anons",
    "political_declaration": "Deklarasyon politik",
    "police_statement": "Deklarasyon lapolis",
    "interview": "Entèvyou",
    "eyewitness_account": "Temwayaj",
    "revelation": "Revelasyon",
    "new_development": "Nouvo devlopman",
    "explanation": "Eksplikasyon",
    "question_answer": "Kesyon ak repons",
    "statement": "Deklarasyon",
    "emotional_newsworthy": "Moman emosyonèl",
    "other": "Lòt",
}


class Candidate(BaseModel):
    start_sentence: int = Field(description="ID number of the first transcript sentence (S<id>) of the moment")
    end_sentence: int = Field(description="ID number of the last transcript sentence of the moment (inclusive)")
    title: str = Field(description="Short working title in Haitian Creole")
    category: Category
    importance: int = Field(description="Editorial importance 0-100")
    reason: str = Field(description="Why this moment matters editorially (English or Kreyòl)")
    speakers: list[str] = Field(description="Names/roles of speakers if identifiable from the transcript, else empty")
    verification_status: Verification
    is_complete_statement: bool = Field(description="True if the range contains the complete statement without cutting anyone off")


class SkipSpan(BaseModel):
    start_sentence: int
    end_sentence: int
    kind: SkipKind
    reason: str
    needed_for_context: bool = Field(description="True if removing it would hurt understanding of the story")


class DiscoveryOutput(BaseModel):
    chunk_summary: str = Field(description="3-6 sentence factual summary of this part, in Haitian Creole")
    key_entities: list[str] = Field(description="People, organizations, places, events mentioned")
    candidates: list[Candidate]
    skip_spans: list[SkipSpan]


class GlobalOutput(BaseModel):
    story_summary_ht: str = Field(description="Factual summary of the whole recording in Haitian Creole")
    main_topics: list[str]
    key_people: list[str]
    editorial_notes: str = Field(description="What is new, what is claimed vs confirmed, what needs verification")


class RefinedClip(BaseModel):
    candidate_ids: list[int] = Field(description="IDs (C<n>) of the candidates this clip covers; several if merged")
    keep: bool = Field(description="False to drop (duplicate, irrelevant, not newsworthy)")
    start_sentence: int
    end_sentence: int
    title: str = Field(description="Clip title in Haitian Creole")
    summary_ht: str = Field(description="2-4 sentence neutral summary in Haitian Creole")
    importance: int = Field(description="Final editorial importance 0-100")
    reason: str
    category: Category
    speakers: list[str]
    youtube_title_ht: str = Field(description="Suggested YouTube title in Haitian Creole, factual, no clickbait, <= 100 chars")
    intro_ht: str = Field(description="1-2 sentence introduction an anchor could read, in Haitian Creole")
    verification_status: Verification
    verification_notes: str = Field(description="Which statements are confirmed facts, attributed claims, opinions or unverified allegations")
    context_warning: str = Field(description="Empty, or a warning if meaning depends on context outside the clip")


class RefinementOutput(BaseModel):
    clips: list[RefinedClip]
