"""AI providers returning validated structured output (Pydantic models).

* Claude: official ``anthropic`` SDK, ``beta.messages.parse`` with the Pydantic schema as
  ``output_format`` (structured outputs), adaptive thinking (model default) with a
  configurable ``effort``, and server-side refusal fallbacks on models that support them.
* OpenAI: official ``openai`` SDK, ``chat.completions.parse`` with ``response_format``.

Keys are read from environment variables (ANTHROPIC_API_KEY / OPENAI_API_KEY).
"""

from __future__ import annotations

import logging
from typing import Any, Optional, Type, TypeVar

from pydantic import BaseModel, ValidationError

from ...config import RuntimeSettings, api_key_for

log = logging.getLogger("hsc.ai")

T = TypeVar("T", bound=BaseModel)

# Models that accept the server-side refusal fallback parameter.
FALLBACK_MODELS = {"claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5", "claude-fable-5-1", "claude-fable-5-2"}
EFFORT_MODELS_PREFIX = ("claude-opus-4-5", "claude-opus-4-6", "claude-opus-4-7", "claude-opus-4-8", "claude-opus-5",
                        "claude-sonnet-4-6", "claude-sonnet-5", "claude-haiku-5", "claude-fable", "claude-mythos")


class AIProviderError(RuntimeError):
    pass


class AIResponseError(AIProviderError):
    """The provider answered but the response did not validate."""


class Provider:
    name = "base"
    model = ""

    def structured(self, system: str, user: str, schema: Type[T], *, max_tokens: int = 16000) -> T:
        raise NotImplementedError


class AnthropicProvider(Provider):
    name = "anthropic"

    def __init__(self, model: str, effort: str = "high", refusal_fallback: bool = True,
                 client: Any = None, api_key: Optional[str] = None):
        import anthropic

        self.model = model
        self.effort = effort
        self.refusal_fallback = refusal_fallback
        self._anthropic = anthropic
        self.client = client or anthropic.Anthropic(api_key=api_key or api_key_for("anthropic"), max_retries=3,
                                                     timeout=600)
        self.usage: list[dict[str, Any]] = []

    def structured(self, system: str, user: str, schema: Type[T], *, max_tokens: int = 16000) -> T:
        a = self._anthropic
        kwargs: dict[str, Any] = {
            "model": self.model,
            "max_tokens": max_tokens,
            "system": system,
            "messages": [{"role": "user", "content": user}],
            "output_format": schema,
        }
        if self.model.startswith(EFFORT_MODELS_PREFIX):
            kwargs["output_config"] = {"effort": self.effort}
        if self.refusal_fallback and self.model in FALLBACK_MODELS:
            kwargs["betas"] = ["server-side-fallback-2026-07-01"]
            kwargs["fallbacks"] = "default"
        try:
            resp = self.client.beta.messages.parse(**kwargs)
        except a.AuthenticationError as e:
            raise AIProviderError("Claude API key is missing or invalid. Set it in Settings or backend/.env.") from e
        except a.PermissionDeniedError as e:
            raise AIProviderError(f"Claude API refused access: {e}") from e
        except a.NotFoundError as e:
            raise AIProviderError(f"Model '{self.model}' was not found. Check the model name in Settings.") from e
        except a.RateLimitError as e:
            raise AIProviderError("Claude API rate limit reached after retries. Try again in a minute.") from e
        except a.BadRequestError as e:
            raise AIProviderError(f"Claude API rejected the request: {e}") from e
        except a.APIStatusError as e:
            raise AIProviderError(f"Claude API error {e.status_code}: {e}") from e
        except a.APIConnectionError as e:
            raise AIProviderError("Could not reach the Claude API (network/proxy problem).") from e
        except ValidationError as e:
            raise AIResponseError(f"Claude returned output that does not match the schema: {e}") from e
        usage = getattr(resp, "usage", None)
        if usage is not None:
            self.usage.append({"input": getattr(usage, "input_tokens", 0), "output": getattr(usage, "output_tokens", 0)})
        if resp.stop_reason == "refusal":
            raise AIProviderError("Claude declined to analyze this part of the transcript (safety refusal).")
        if resp.stop_reason == "max_tokens":
            raise AIResponseError("Claude's answer was cut off (max_tokens). Reduce the chunk size in Settings.")
        parsed = getattr(resp, "parsed_output", None)
        if parsed is None:
            raise AIResponseError("Claude returned no structured output.")
        return parsed


class OpenAIProvider(Provider):
    name = "openai"

    def __init__(self, model: str, client: Any = None, api_key: Optional[str] = None):
        import openai

        self.model = model
        self._openai = openai
        self.client = client or openai.OpenAI(api_key=api_key or api_key_for("openai"), max_retries=3, timeout=600)
        self.usage: list[dict[str, Any]] = []

    def structured(self, system: str, user: str, schema: Type[T], *, max_tokens: int = 16000) -> T:
        o = self._openai
        try:
            resp = self.client.chat.completions.parse(
                model=self.model,
                messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
                response_format=schema,
                max_completion_tokens=max_tokens,
            )
        except o.AuthenticationError as e:
            raise AIProviderError("OpenAI API key is missing or invalid. Set it in Settings or backend/.env.") from e
        except o.NotFoundError as e:
            raise AIProviderError(f"OpenAI model '{self.model}' was not found.") from e
        except o.RateLimitError as e:
            raise AIProviderError("OpenAI rate limit reached after retries.") from e
        except o.APIStatusError as e:
            raise AIProviderError(f"OpenAI API error {e.status_code}: {e}") from e
        except o.APIConnectionError as e:
            raise AIProviderError("Could not reach the OpenAI API (network/proxy problem).") from e
        except ValidationError as e:
            raise AIResponseError(f"OpenAI returned output that does not match the schema: {e}") from e
        choice = resp.choices[0]
        if getattr(choice.message, "refusal", None):
            raise AIProviderError(f"OpenAI declined: {choice.message.refusal}")
        if choice.finish_reason == "length":
            raise AIResponseError("OpenAI's answer was cut off. Reduce the chunk size in Settings.")
        if choice.message.parsed is None:
            raise AIResponseError("OpenAI returned no structured output.")
        if resp.usage:
            self.usage.append({"input": resp.usage.prompt_tokens, "output": resp.usage.completion_tokens})
        return choice.message.parsed


def build_provider(settings: RuntimeSettings) -> Optional[Provider]:
    """Return a configured provider, or None when no key is available (heuristic fallback)."""
    if settings.ai_provider == "anthropic" and api_key_for("anthropic"):
        return AnthropicProvider(settings.anthropic_model, settings.ai_effort, settings.ai_refusal_fallback)
    if settings.ai_provider == "openai" and api_key_for("openai"):
        return OpenAIProvider(settings.openai_model)
    return None
