from dataclasses import dataclass, field
from typing import Any, Protocol

from ..config import settings


@dataclass
class ToolCall:
    name: str
    arguments: dict[str, Any]


@dataclass
class TokenUsage:
    prompt_tokens: int = 0
    completion_tokens: int = 0


@dataclass
class LLMResponse:
    content: str | None = None
    tool_calls: list[ToolCall] = field(default_factory=list)
    usage: TokenUsage = field(default_factory=TokenUsage)


class LLMProvider(Protocol):
    async def complete(
        self,
        messages: list[dict[str, Any]],
        tools: list[dict[str, Any]] | None = None,
        max_tokens: int = 512,
    ) -> LLMResponse: ...


class StubProvider:
    """Returns a deterministic response. Used until a real provider is wired."""

    async def complete(
        self,
        messages: list[dict[str, Any]],
        tools: list[dict[str, Any]] | None = None,
        max_tokens: int = 512,
    ) -> LLMResponse:
        return LLMResponse(content="[stub] LLM provider not configured.")


def get_provider() -> LLMProvider:
    if settings.llm_provider == "stub":
        return StubProvider()
    raise NotImplementedError(f"LLM provider {settings.llm_provider!r} not implemented yet")
