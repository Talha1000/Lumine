"""
Unified Provider Adapters for OpenAI, Anthropic, Google Gemini, xAI, and
OpenAI-Compatible Endpoints.

Provides normalized streaming & non-streaming chat completion, multimodal input
encoding, structured tool calling, token metering, and structured error telemetry.
"""

import asyncio
import json
import logging
import time
from dataclasses import dataclass, field
from typing import Any, AsyncGenerator, Dict, List, Optional
import httpx

from app.config import settings
from app.runtime.credentials import get_effective_credentials
from app.runtime.diagnostics import provider_diagnostics, sanitize_diagnostic_message
from app.runtime.model_registry import ModelCapability

logger = logging.getLogger("lumine.providers")


@dataclass
class ToolSpec:
    name: str
    description: str
    parameters: Dict[str, Any]


@dataclass
class ToolCallDelta:
    id: str
    name: str
    arguments: Dict[str, Any]


@dataclass
class ProviderResponse:
    text: str = ""
    tool_calls: List[ToolCallDelta] = field(default_factory=list)
    input_tokens: int = 0
    output_tokens: int = 0
    finish_reason: str = "stop"
    raw_model: str = ""
    latency_ms: float = 0.0
    error: Optional[str] = None


def _safe_json_loads(raw: str) -> Dict[str, Any]:
    try:
        parsed = json.loads(raw)
        return parsed if isinstance(parsed, dict) else {"value": parsed}
    except Exception:
        return {}


def _classify_http_status(status_code: int) -> str:
    if status_code in (401, 403):
        return "auth_failure"
    if status_code == 429:
        return "rate_limit"
    if status_code >= 500:
        return "connectivity"
    return "http_error"


def _classify_exception(exc: Exception) -> str:
    if isinstance(exc, httpx.TimeoutException):
        return "timeout"
    if isinstance(exc, (httpx.ConnectError, httpx.NetworkError, httpx.RemoteProtocolError)):
        return "connectivity"
    return "http_error"


class ProviderManager:
    def __init__(self, transport: Optional[httpx.AsyncBaseTransport] = None) -> None:
        self._transport = transport

    def set_transport(self, transport: Optional[httpx.AsyncBaseTransport]) -> None:
        """Allows dependency injection of an httpx transport (e.g. MockTransport in tests)."""
        self._transport = transport

    def _headers_openai(self, api_key: str) -> Dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"
        return headers

    def _endpoint_for_openai_family(self, provider: str) -> tuple[str, str]:
        creds = get_effective_credentials()
        if provider == "openai":
            return settings.OPENAI_BASE_URL.rstrip("/"), creds.openai_api_key
        if provider == "xai":
            return settings.XAI_BASE_URL.rstrip("/"), creds.xai_api_key
        if provider == "compatible":
            return creds.compatible_base_url.rstrip("/"), creds.compatible_api_key
        raise ValueError(f"Not an OpenAI-family provider: {provider}")

    def _convert_messages_openai(
        self, system_prompt: str, messages: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        out: List[Dict[str, Any]] = []
        if system_prompt:
            out.append({"role": "system", "content": system_prompt})

        for msg in messages:
            role = msg.get("role", "user")
            if role == "tool":
                out.append(
                    {
                        "role": "tool",
                        "tool_call_id": msg.get("tool_call_id", "call_0"),
                        "content": str(msg.get("content", "")),
                    }
                )
                continue

            if role == "assistant" and msg.get("tool_calls"):
                out.append(
                    {
                        "role": "assistant",
                        "content": msg.get("content") or None,
                        "tool_calls": [
                            {
                                "id": tc.get("id", f"call_{i}"),
                                "type": "function",
                                "function": {
                                    "name": tc["name"],
                                    "arguments": json.dumps(tc.get("arguments", {})),
                                },
                            }
                            for i, tc in enumerate(msg["tool_calls"])
                        ],
                    }
                )
                continue

            images = msg.get("images") or []
            if images and role == "user":
                parts: List[Dict[str, Any]] = [{"type": "text", "text": str(msg.get("content", ""))}]
                for img in images:
                    b64 = img.get("base64_data")
                    mime = img.get("mime_type", "image/png")
                    if b64:
                        parts.append(
                            {
                                "type": "image_url",
                                "image_url": {"url": f"data:{mime};base64,{b64}"},
                            }
                        )
                out.append({"role": "user", "content": parts})
            else:
                out.append({"role": role, "content": str(msg.get("content", ""))})
        return out

    async def stream_chat(
        self,
        model: ModelCapability,
        system_prompt: str,
        messages: List[Dict[str, Any]],
        tools: Optional[List[ToolSpec]] = None,
        temperature: float = 0.4,
        max_tokens: Optional[int] = None,
        json_mode: bool = False,
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """
        Streams normalized events:
          {"type": "token", "text": str}
          {"type": "tool_call", "id": str, "name": str, "arguments": dict}
          {"type": "usage", "input_tokens": int, "output_tokens": int}
          {"type": "error", "error": str}
          {"type": "done", "finish_reason": str, "latency_ms": float}
        """
        t0 = time.perf_counter()
        if model.provider == "google":
            async for ev in self._stream_gemini(
                model, system_prompt, messages, tools, temperature, max_tokens, json_mode, t0
            ):
                yield ev
        elif model.provider == "anthropic":
            async for ev in self._stream_anthropic(
                model, system_prompt, messages, tools, temperature, max_tokens, t0
            ):
                yield ev
        else:
            async for ev in self._stream_openai_family(
                model, system_prompt, messages, tools, temperature, max_tokens, json_mode, t0
            ):
                yield ev

    async def complete_chat(
        self,
        model: ModelCapability,
        system_prompt: str,
        messages: List[Dict[str, Any]],
        tools: Optional[List[ToolSpec]] = None,
        temperature: float = 0.3,
        max_tokens: Optional[int] = None,
        json_mode: bool = False,
    ) -> ProviderResponse:
        resp = ProviderResponse(raw_model=model.id)
        tokens: List[str] = []
        t0 = time.perf_counter()
        async for ev in self.stream_chat(
            model=model,
            system_prompt=system_prompt,
            messages=messages,
            tools=tools,
            temperature=temperature,
            max_tokens=max_tokens,
            json_mode=json_mode,
        ):
            etype = ev.get("type")
            if etype == "token":
                tokens.append(ev.get("text", ""))
            elif etype == "tool_call":
                resp.tool_calls.append(
                    ToolCallDelta(
                        id=ev.get("id", f"call_{len(resp.tool_calls)}"),
                        name=ev["name"],
                        arguments=ev.get("arguments", {}),
                    )
                )
            elif etype == "usage":
                resp.input_tokens = max(resp.input_tokens, int(ev.get("input_tokens", 0)))
                resp.output_tokens = max(resp.output_tokens, int(ev.get("output_tokens", 0)))
            elif etype == "error":
                resp.error = ev.get("error")
                resp.finish_reason = "error"
            elif etype == "done":
                resp.finish_reason = ev.get("finish_reason", "stop")
        resp.text = "".join(tokens)
        resp.latency_ms = round((time.perf_counter() - t0) * 1000, 1)
        return resp

    async def _stream_openai_family(
        self,
        model: ModelCapability,
        system_prompt: str,
        messages: List[Dict[str, Any]],
        tools: Optional[List[ToolSpec]],
        temperature: float,
        max_tokens: Optional[int],
        json_mode: bool,
        t0: float,
    ) -> AsyncGenerator[Dict[str, Any], None]:
        base_url, api_key = self._endpoint_for_openai_family(model.provider)
        url = f"{base_url}/chat/completions"

        is_reasoning_openai = model.provider == "openai" and model.id.startswith(("o1", "o3", "o4"))

        payload: Dict[str, Any] = {
            "model": model.id,
            "messages": self._convert_messages_openai(system_prompt, messages),
            "stream": True,
        }
        if not is_reasoning_openai:
            payload["temperature"] = temperature
        if max_tokens:
            if is_reasoning_openai:
                payload["max_completion_tokens"] = max_tokens
            else:
                payload["max_tokens"] = max_tokens
        if json_mode:
            payload["response_format"] = {"type": "json_object"}
        if model.provider in {"openai", "compatible"}:
            payload["stream_options"] = {"include_usage": True}

        if tools and model.supports_tools:
            payload["tools"] = [
                {
                    "type": "function",
                    "function": {
                        "name": t.name,
                        "description": t.description,
                        "parameters": t.parameters,
                    },
                }
                for t in tools
            ]
            if model.provider == "openai":
                payload["parallel_tool_calls"] = True

        tool_buffers: Dict[str, Dict[str, Any]] = {}
        index_to_key: Dict[int, str] = {}
        finish_reason = "stop"

        try:
            async with httpx.AsyncClient(
                timeout=settings.AI_REQUEST_TIMEOUT_SECONDS,
                transport=self._transport,
            ) as client:
                async with client.stream(
                    "POST", url, headers=self._headers_openai(api_key), json=payload
                ) as response:
                    if response.status_code != 200:
                        body = await response.aread()
                        err_type = _classify_http_status(response.status_code)
                        raw_msg = f"{model.provider} HTTP {response.status_code}: {body.decode('utf-8', 'ignore')[:300]}"
                        safe_msg = sanitize_diagnostic_message(raw_msg)
                        provider_diagnostics.record_failure(model.provider, err_type, safe_msg, response.status_code)
                        logger.warning("[provider:%s] %s HTTP %s", model.provider, err_type, response.status_code)
                        yield {
                            "type": "error",
                            "error": safe_msg,
                            "error_type": err_type,
                            "status_code": response.status_code,
                        }
                        return

                    async for raw_line in response.aiter_lines():
                        line = raw_line.strip()
                        if not line.startswith("data:"):
                            continue
                        data_str = line[5:].strip()
                        if data_str == "[DONE]":
                            break
                        try:
                            chunk = json.loads(data_str)
                        except Exception:
                            continue

                        if chunk.get("usage"):
                            u = chunk["usage"]
                            yield {
                                "type": "usage",
                                "input_tokens": u.get("prompt_tokens", 0),
                                "output_tokens": u.get("completion_tokens", 0),
                            }

                        choices = chunk.get("choices") or []
                        if not choices:
                            continue
                        choice = choices[0]
                        if choice.get("finish_reason"):
                            finish_reason = choice["finish_reason"]
                        delta = choice.get("delta") or {}

                        if delta.get("content"):
                            yield {"type": "token", "text": delta["content"]}

                        for tc in delta.get("tool_calls") or []:
                            idx = tc.get("index", 0)
                            tc_id = tc.get("id")
                            if tc_id and idx in index_to_key and index_to_key[idx] != tc_id:
                                buf_key = tc_id
                            elif tc_id:
                                buf_key = tc_id
                            else:
                                buf_key = index_to_key.get(idx, f"idx_{idx}")
                            index_to_key[idx] = buf_key
                            if buf_key not in tool_buffers:
                                tool_buffers[buf_key] = {
                                    "order": len(tool_buffers),
                                    "id": tc_id or f"call_{idx}",
                                    "name": "",
                                    "args": "",
                                }
                            buf = tool_buffers[buf_key]
                            if tc_id:
                                buf["id"] = tc_id
                            fn = tc.get("function") or {}
                            if fn.get("name"):
                                incoming_name = str(fn["name"])
                                if not (buf["name"] and buf["name"] == incoming_name):
                                    buf["name"] += incoming_name
                            if fn.get("arguments"):
                                buf["args"] += str(fn["arguments"])

            for _, buf in sorted(tool_buffers.items(), key=lambda kv: kv[1]["order"]):
                if buf["name"]:
                    yield {
                        "type": "tool_call",
                        "id": buf["id"],
                        "name": buf["name"],
                        "arguments": _safe_json_loads(buf["args"]),
                    }
            latency_ms = round((time.perf_counter() - t0) * 1000, 1)
            provider_diagnostics.record_success(model.provider, model.id, latency_ms)
            yield {
                "type": "done",
                "finish_reason": finish_reason,
                "latency_ms": latency_ms,
            }
        except asyncio.CancelledError:
            logger.info("[provider:%s] stream cancelled by client", model.provider)
            raise
        except Exception as exc:
            err_type = _classify_exception(exc)
            safe_msg = sanitize_diagnostic_message(f"{model.provider} request failed: {exc}")
            provider_diagnostics.record_failure(model.provider, err_type, safe_msg, None)
            logger.warning("[provider:%s] %s: %s", model.provider, err_type, safe_msg)
            yield {"type": "error", "error": safe_msg, "error_type": err_type, "status_code": None}

    async def _stream_anthropic(
        self,
        model: ModelCapability,
        system_prompt: str,
        messages: List[Dict[str, Any]],
        tools: Optional[List[ToolSpec]],
        temperature: float,
        max_tokens: Optional[int],
        t0: float,
    ) -> AsyncGenerator[Dict[str, Any], None]:
        creds = get_effective_credentials()
        url = f"{settings.ANTHROPIC_BASE_URL.rstrip('/')}/messages"
        headers = {
            "x-api-key": creds.anthropic_api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        }

        ant_msgs: List[Dict[str, Any]] = []

        def _append_user_blocks(blocks: List[Dict[str, Any]]) -> None:
            if ant_msgs and ant_msgs[-1]["role"] == "user":
                existing = ant_msgs[-1]["content"]
                if isinstance(existing, str):
                    ant_msgs[-1]["content"] = [{"type": "text", "text": existing}] + blocks
                else:
                    ant_msgs[-1]["content"].extend(blocks)
            else:
                ant_msgs.append({"role": "user", "content": blocks})

        for msg in messages:
            role = msg.get("role", "user")
            if role == "tool":
                tool_block: Dict[str, Any] = {
                    "type": "tool_result",
                    "tool_use_id": msg.get("tool_call_id", "call_0"),
                    "content": str(msg.get("content", "")),
                }
                if msg.get("is_error"):
                    tool_block["is_error"] = True
                _append_user_blocks([tool_block])
            elif role == "assistant" and msg.get("tool_calls"):
                blocks: List[Dict[str, Any]] = []
                if msg.get("content"):
                    blocks.append({"type": "text", "text": msg["content"]})
                for i, tc in enumerate(msg["tool_calls"]):
                    blocks.append(
                        {
                            "type": "tool_use",
                            "id": tc.get("id", f"toolu_{i}"),
                            "name": tc["name"],
                            "input": tc.get("arguments", {}),
                        }
                    )
                ant_msgs.append({"role": "assistant", "content": blocks})
            else:
                images = msg.get("images") or []
                if images and role == "user":
                    blocks = [{"type": "text", "text": str(msg.get("content", ""))}]
                    for img in images:
                        b64 = img.get("base64_data")
                        mime = img.get("mime_type", "image/png")
                        if b64:
                            blocks.append(
                                {
                                    "type": "image",
                                    "source": {"type": "base64", "media_type": mime, "data": b64},
                                }
                            )
                    _append_user_blocks(blocks)
                elif role == "assistant":
                    ant_msgs.append({"role": "assistant", "content": str(msg.get("content", ""))})
                else:
                    _append_user_blocks([{"type": "text", "text": str(msg.get("content", ""))}])

        payload: Dict[str, Any] = {
            "model": model.id,
            "max_tokens": max_tokens or 4096,
            "temperature": temperature,
            "messages": ant_msgs,
            "stream": True,
        }
        if system_prompt:
            payload["system"] = system_prompt
        if tools and model.supports_tools:
            payload["tools"] = [
                {
                    "name": t.name,
                    "description": t.description,
                    "input_schema": t.parameters,
                }
                for t in tools
            ]

        active_tool: Optional[Dict[str, str]] = None
        input_tokens = 0
        output_tokens = 0

        try:
            async with httpx.AsyncClient(
                timeout=settings.AI_REQUEST_TIMEOUT_SECONDS,
                transport=self._transport,
            ) as client:
                async with client.stream("POST", url, headers=headers, json=payload) as response:
                    if response.status_code != 200:
                        body = await response.aread()
                        err_type = _classify_http_status(response.status_code)
                        raw_msg = f"anthropic HTTP {response.status_code}: {body.decode('utf-8', 'ignore')[:300]}"
                        safe_msg = sanitize_diagnostic_message(raw_msg)
                        provider_diagnostics.record_failure("anthropic", err_type, safe_msg, response.status_code)
                        logger.warning("[provider:anthropic] %s HTTP %s", err_type, response.status_code)
                        yield {
                            "type": "error",
                            "error": safe_msg,
                            "error_type": err_type,
                            "status_code": response.status_code,
                        }
                        return

                    async for raw_line in response.aiter_lines():
                        line = raw_line.strip()
                        if not line.startswith("data:"):
                            continue
                        try:
                            event = json.loads(line[5:].strip())
                        except Exception:
                            continue

                        etype = event.get("type")
                        if etype == "message_start":
                            usage = (event.get("message") or {}).get("usage") or {}
                            input_tokens = usage.get("input_tokens", 0)
                        elif etype == "content_block_start":
                            block = event.get("content_block") or {}
                            if block.get("type") == "tool_use":
                                active_tool = {
                                    "id": block.get("id", "toolu_0"),
                                    "name": block.get("name", ""),
                                    "args": "",
                                }
                        elif etype == "content_block_delta":
                            delta = event.get("delta") or {}
                            if delta.get("type") == "text_delta" and delta.get("text"):
                                yield {"type": "token", "text": delta["text"]}
                            elif delta.get("type") == "input_json_delta" and active_tool is not None:
                                active_tool["args"] += delta.get("partial_json", "")
                        elif etype == "content_block_stop" and active_tool is not None:
                            yield {
                                "type": "tool_call",
                                "id": active_tool["id"],
                                "name": active_tool["name"],
                                "arguments": _safe_json_loads(active_tool["args"]),
                            }
                            active_tool = None
                        elif etype == "message_delta":
                            usage = event.get("usage") or {}
                            output_tokens = usage.get("output_tokens", output_tokens)

            latency_ms = round((time.perf_counter() - t0) * 1000, 1)
            provider_diagnostics.record_success("anthropic", model.id, latency_ms)
            yield {"type": "usage", "input_tokens": input_tokens, "output_tokens": output_tokens}
            yield {
                "type": "done",
                "finish_reason": "stop",
                "latency_ms": latency_ms,
            }
        except asyncio.CancelledError:
            logger.info("[provider:anthropic] stream cancelled by client")
            raise
        except Exception as exc:
            err_type = _classify_exception(exc)
            safe_msg = sanitize_diagnostic_message(f"anthropic request failed: {exc}")
            provider_diagnostics.record_failure("anthropic", err_type, safe_msg, None)
            logger.warning("[provider:anthropic] %s: %s", err_type, safe_msg)
            yield {"type": "error", "error": safe_msg, "error_type": err_type, "status_code": None}

    async def _stream_gemini(
        self,
        model: ModelCapability,
        system_prompt: str,
        messages: List[Dict[str, Any]],
        tools: Optional[List[ToolSpec]],
        temperature: float,
        max_tokens: Optional[int],
        json_mode: bool,
        t0: float,
    ) -> AsyncGenerator[Dict[str, Any], None]:
        creds = get_effective_credentials()
        base = settings.GEMINI_BASE_URL.rstrip("/")
        url = f"{base}/models/{model.id}:streamGenerateContent?key={creds.gemini_api_key}&alt=sse"

        contents: List[Dict[str, Any]] = []
        for msg in messages:
            role = msg.get("role", "user")
            if role == "tool":
                fn_part = {
                    "functionResponse": {
                        "name": msg.get("tool_name", "tool"),
                        "response": {"content": msg.get("content", "")},
                    }
                }
                if contents and contents[-1]["role"] == "user":
                    contents[-1]["parts"].append(fn_part)
                else:
                    contents.append({"role": "user", "parts": [fn_part]})
                continue

            if role == "assistant" and msg.get("tool_calls"):
                parts: List[Dict[str, Any]] = []
                if msg.get("content"):
                    parts.append({"text": msg["content"]})
                for tc in msg["tool_calls"]:
                    fc_part: Dict[str, Any] = {
                        "functionCall": {
                            "name": tc["name"],
                            "args": tc.get("arguments", {}),
                        }
                    }
                    if tc.get("thought_signature"):
                        fc_part["thoughtSignature"] = tc["thought_signature"]
                    parts.append(fc_part)
                contents.append({"role": "model", "parts": parts})
                continue

            parts = []
            text = str(msg.get("content", ""))
            if text:
                parts.append({"text": text})
            for img in msg.get("images") or []:
                b64 = img.get("base64_data")
                mime = img.get("mime_type", "image/png")
                if b64:
                    parts.append({"inlineData": {"mimeType": mime, "data": b64}})
            for aud in msg.get("audio") or []:
                b64 = aud.get("base64_data")
                mime = aud.get("mime_type", "audio/mp3")
                if b64:
                    parts.append({"inlineData": {"mimeType": mime, "data": b64}})
            if not parts:
                parts.append({"text": ""})

            contents.append({"role": "model" if role == "assistant" else "user", "parts": parts})

        gen_cfg: Dict[str, Any] = {
            "temperature": temperature,
            "maxOutputTokens": max_tokens or model.max_output_tokens,
        }
        if json_mode:
            gen_cfg["responseMimeType"] = "application/json"

        payload: Dict[str, Any] = {
            "contents": contents,
            "generationConfig": gen_cfg,
        }
        if system_prompt:
            payload["systemInstruction"] = {"parts": [{"text": system_prompt}]}
        if tools and model.supports_tools:
            payload["tools"] = [
                {
                    "functionDeclarations": [
                        {
                            "name": t.name,
                            "description": t.description,
                            "parameters": t.parameters,
                        }
                        for t in tools
                    ]
                }
            ]

        input_tokens = 0
        output_tokens = 0

        try:
            async with httpx.AsyncClient(
                timeout=settings.AI_REQUEST_TIMEOUT_SECONDS,
                transport=self._transport,
            ) as client:
                async with client.stream("POST", url, json=payload) as response:
                    if response.status_code != 200:
                        body = await response.aread()
                        err_type = _classify_http_status(response.status_code)
                        raw_msg = f"google HTTP {response.status_code}: {body.decode('utf-8', 'ignore')[:300]}"
                        safe_msg = sanitize_diagnostic_message(raw_msg)
                        provider_diagnostics.record_failure("google", err_type, safe_msg, response.status_code)
                        logger.warning("[provider:google] %s HTTP %s", err_type, response.status_code)
                        yield {
                            "type": "error",
                            "error": safe_msg,
                            "error_type": err_type,
                            "status_code": response.status_code,
                        }
                        return

                    async for raw_line in response.aiter_lines():
                        line = raw_line.strip()
                        if not line.startswith("data:"):
                            continue
                        try:
                            chunk = json.loads(line[5:].strip())
                        except Exception:
                            continue

                        usage = chunk.get("usageMetadata") or {}
                        if usage:
                            input_tokens = usage.get("promptTokenCount", input_tokens)
                            output_tokens = usage.get("candidatesTokenCount", output_tokens)

                        candidates = chunk.get("candidates") or []
                        if not candidates:
                            continue
                        parts = (candidates[0].get("content") or {}).get("parts") or []
                        for idx, part in enumerate(parts):
                            if part.get("thought"):
                                continue
                            if part.get("text"):
                                yield {"type": "token", "text": part["text"]}
                            if part.get("functionCall"):
                                fc = part["functionCall"]
                                tc_event: Dict[str, Any] = {
                                    "type": "tool_call",
                                    "id": f"gemini_call_{idx}",
                                    "name": fc.get("name", ""),
                                    "arguments": fc.get("args") or {},
                                }
                                if part.get("thoughtSignature"):
                                    tc_event["thought_signature"] = part["thoughtSignature"]
                                yield tc_event

            latency_ms = round((time.perf_counter() - t0) * 1000, 1)
            provider_diagnostics.record_success("google", model.id, latency_ms)
            yield {"type": "usage", "input_tokens": input_tokens, "output_tokens": output_tokens}
            yield {
                "type": "done",
                "finish_reason": "stop",
                "latency_ms": latency_ms,
            }
        except asyncio.CancelledError:
            logger.info("[provider:google] stream cancelled by client")
            raise
        except Exception as exc:
            err_type = _classify_exception(exc)
            safe_msg = sanitize_diagnostic_message(f"google request failed: {exc}")
            provider_diagnostics.record_failure("google", err_type, safe_msg, None)
            logger.warning("[provider:google] %s: %s", err_type, safe_msg)
            yield {"type": "error", "error": safe_msg, "error_type": err_type, "status_code": None}


provider_manager = ProviderManager()
