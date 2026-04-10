"""Utility for calling a local Ollama server with strict JSON output."""

from __future__ import annotations

import json
from typing import Any

import httpx

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL_NAME = "gemma4:26b"
DEFAULT_TIMEOUT = 60.0

SYSTEM_PROMPT = (
    "You are a trading-agent assistant. "
    "You MUST respond with a single valid JSON object and nothing else. "
    "Do not wrap it in markdown, do not add commentary."
)


class OllamaError(RuntimeError):
    """Raised when the Ollama call fails or returns unusable output."""


async def query_ollama(
    prompt: str,
    *,
    system: str = SYSTEM_PROMPT,
    model: str = MODEL_NAME,
    timeout: float = DEFAULT_TIMEOUT,
) -> dict[str, Any]:
    """Send market data or instructions to the local Ollama server.

    Args:
        prompt: The user content — market data blob, instructions, etc.
        system: System prompt enforcing JSON-only output.
        model: Ollama model tag (defaults to qwen2.5-coder:14b).
        timeout: Request timeout in seconds.

    Returns:
        Parsed JSON object returned by the model.

    Raises:
        OllamaError: If the server is unreachable, times out, returns a
            non-2xx response, or produces output that is not valid JSON.
    """
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": prompt},
        ],
        "stream": False,
        "format": "json",  # Ollama native JSON mode
        "options": {"temperature": 0.2},
    }

    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(OLLAMA_URL, json=payload)
            response.raise_for_status()
    except httpx.ConnectError as exc:
        raise OllamaError(
            f"Cannot reach Ollama at {OLLAMA_URL}. Is `ollama serve` running?"
        ) from exc
    except httpx.TimeoutException as exc:
        raise OllamaError(
            f"Ollama request timed out after {timeout}s"
        ) from exc
    except httpx.HTTPStatusError as exc:
        raise OllamaError(
            f"Ollama returned HTTP {exc.response.status_code}: {exc.response.text}"
        ) from exc
    except httpx.HTTPError as exc:
        raise OllamaError(f"Ollama request failed: {exc}") from exc

    try:
        body = response.json()
        content = body["message"]["content"]
    except (KeyError, ValueError) as exc:
        raise OllamaError(f"Unexpected Ollama response shape: {response.text}") from exc

    try:
        return json.loads(content)
    except json.JSONDecodeError as exc:
        raise OllamaError(
            f"Model did not return valid JSON. Raw content: {content!r}"
        ) from exc
