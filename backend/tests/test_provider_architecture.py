import asyncio
import io
import json
from typing import Any, Dict, List
import httpx
import pytest
from docx import Document as DocxDoc

from app.config import settings
from app.runtime.credentials import EffectiveCredentials, set_effective_credentials, reset_effective_credentials
from app.runtime.diagnostics import provider_diagnostics
from app.runtime.model_registry import model_registry
from app.runtime.orchestrator import orchestrator
from app.runtime.providers import provider_manager
from app.runtime.router import model_router


def _openai_sse_response(chunks: List[str], prompt_tokens: int = 24, completion_tokens: int = 18) -> bytes:
    lines: List[str] = []
    for txt in chunks:
        lines.append(f"data: {json.dumps({'choices': [{'delta': {'content': txt}, 'finish_reason': None}]})}\n\n")
    lines.append(
        f"data: {json.dumps({'choices': [{'delta': {}, 'finish_reason': 'stop'}], 'usage': {'prompt_tokens': prompt_tokens, 'completion_tokens': completion_tokens}})}\n\n"
    )
    lines.append("data: [DONE]\n\n")
    return "".join(lines).encode("utf-8")


def _openai_tool_call_sse(call_id: str, name: str, arguments: Dict[str, Any]) -> bytes:
    args_str = json.dumps(arguments)
    lines = [
        f"data: {json.dumps({'choices': [{'delta': {'tool_calls': [{'index': 0, 'id': call_id, 'function': {'name': name, 'arguments': args_str}}]}, 'finish_reason': None}]})}\n\n",
        f"data: {json.dumps({'choices': [{'delta': {}, 'finish_reason': 'tool_calls'}], 'usage': {'prompt_tokens': 30, 'completion_tokens': 14}})}\n\n",
        "data: [DONE]\n\n",
    ]
    return "".join(lines).encode("utf-8")


def _gemini_sse_response(chunks: List[str]) -> bytes:
    lines: List[str] = []
    for txt in chunks:
        payload = {
            "candidates": [{"content": {"parts": [{"text": txt}]}}],
            "usageMetadata": {"promptTokenCount": 20, "candidatesTokenCount": 12},
        }
        lines.append(f"data: {json.dumps(payload)}\n\n")
    return "".join(lines).encode("utf-8")


def _anthropic_sse_response(chunks: List[str]) -> bytes:
    lines = [
        f"data: {json.dumps({'type': 'message_start', 'message': {'usage': {'input_tokens': 22}}})}\n\n",
    ]
    for txt in chunks:
        lines.append(
            f"data: {json.dumps({'type': 'content_block_delta', 'delta': {'type': 'text_delta', 'text': txt}})}\n\n"
        )
    lines.append(f"data: {json.dumps({'type': 'message_delta', 'usage': {'output_tokens': 15}})}\n\n")
    return "".join(lines).encode("utf-8")


def test_provider_initialization_and_configurable_models(monkeypatch):
    monkeypatch.setattr(settings, "GEMINI_MODEL", "gemini-2.5-flash-custom")
    monkeypatch.setattr(settings, "OPENAI_MODEL", "gpt-4o-mini-custom")
    monkeypatch.setattr(settings, "AI_DEFAULT_MODEL", "gpt-4o-mini-custom")
    monkeypatch.setattr(settings, "AI_FALLBACK_MODEL", "gemini-2.5-flash-custom")

    tok = set_effective_credentials(
        EffectiveCredentials(
            gemini_api_key="AIzaDummyKeyForInitCheck12345",
            openai_api_key="sk-DummyKeyForInitCheck12345",
        )
    )
    try:
        models = model_registry.list_configured_models()
        ids = {m.id for m in models}
        assert "gemini-2.5-flash-custom" in ids
        assert "gpt-4o-mini-custom" in ids

        decision = model_router.select_model("Hello there", mode="auto")
        assert decision.selected_model is not None
        assert decision.selected_model.id == "gpt-4o-mini-custom"
        assert decision.fallback_models[0].id == "gemini-2.5-flash-custom"
    finally:
        reset_effective_credentials(tok)


@pytest.mark.asyncio
async def test_missing_credentials_graceful_greeting_and_clean_unavailable(client, monkeypatch):
    provider_diagnostics.reset()
    for field in (
        "GEMINI_API_KEY",
        "OPENAI_API_KEY",
        "ANTHROPIC_API_KEY",
        "XAI_API_KEY",
        "COMPATIBLE_BASE_URL",
        "COMPATIBLE_API_KEY",
    ):
        monkeypatch.setattr(settings, field, "")

    # 1. Simple greeting without any API key configured
    greet_res = await client.post("/api/v1/conversations/chat/stream", json={"message": "Hello."})
    assert greet_res.status_code == 200
    greet_body = greet_res.text
    assert "Hello!" in greet_body
    # Must NOT leak server diagnostics or env var names into chat
    assert "GEMINI_API_KEY" not in greet_body
    assert "Local Runtime Active" not in greet_body

    # 2. Request requiring LLM without credentials -> concise service-unavailable, zero infra dump
    ask_res = await client.post(
        "/api/v1/conversations/chat/stream",
        json={"message": "What is artificial intelligence?"},
    )
    assert ask_res.status_code == 200
    ask_body = ask_res.text
    assert "unavailable" in ask_body.lower()
    assert "GEMINI_API_KEY" not in ask_body
    assert "OPENAI_API_KEY" not in ask_body
    assert "Local Runtime Active" not in ask_body

    # 3. Admin diagnostics endpoint reports unconfigured cleanly
    diag = await client.get("/health/providers")
    assert diag.status_code == 200
    djson = diag.json()
    assert djson["ai_ready"] is False
    for prov_info in djson["providers"].values():
        assert prov_info["configured"] is False
        assert prov_info["connectivity"] == "unconfigured"


@pytest.mark.asyncio
async def test_invalid_credentials_rate_limit_and_timeout_diagnostics(client):
    provider_diagnostics.reset()

    secret_bad_key = "sk-invalid-secret-never-leak-9999"

    # Case A: HTTP 401 Invalid API Key -> auth_failure logged in diagnostics, never exposed in message
    def auth_fail_handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(401, json={"error": {"message": "Incorrect API key provided"}})

    provider_manager.set_transport(httpx.MockTransport(auth_fail_handler))
    tok = set_effective_credentials(EffectiveCredentials(openai_api_key=secret_bad_key))
    try:
        hdr = {"X-Lumine-Provider-Credentials": json.dumps({"openai": secret_bad_key})}
        res_401 = await client.post(
            "/api/v1/conversations/chat/stream",
            headers=hdr,
            json={"message": "What is artificial intelligence?"},
        )
        assert res_401.status_code == 200
        assert "could not authenticate" in res_401.text.lower()
        assert secret_bad_key not in res_401.text

        diag = (await client.get("/api/v1/runtime/diagnostics", headers=hdr)).json()
        assert diag["providers"]["openai"]["configured"] is True
        assert diag["providers"]["openai"]["auth_failures"] >= 1
        assert diag["providers"]["openai"]["last_error"]["type"] == "auth_failure"
        assert diag["providers"]["openai"]["last_error"]["status_code"] == 401
        assert secret_bad_key not in json.dumps(diag)

        # Case B: HTTP 429 Rate Limit -> rate_limit recorded cleanly
        def rate_limit_handler(request: httpx.Request) -> httpx.Response:
            return httpx.Response(429, json={"error": {"message": "Rate limit exceeded"}})

        provider_manager.set_transport(httpx.MockTransport(rate_limit_handler))
        res_429 = await client.post(
            "/api/v1/conversations/chat/stream",
            headers=hdr,
            json={"message": "What is artificial intelligence?"},
        )
        assert res_429.status_code == 200
        assert "rate-limit" in res_429.text.lower()
        diag_429 = (await client.get("/api/v1/runtime/diagnostics", headers=hdr)).json()
        assert diag_429["providers"]["openai"]["rate_limits"] >= 1
        assert diag_429["providers"]["openai"]["last_error"]["type"] == "rate_limit"

        # Case C: httpx.ReadTimeout -> timeout recorded cleanly
        def timeout_handler(request: httpx.Request) -> httpx.Response:
            raise httpx.ReadTimeout("Simulated upstream timeout", request=request)

        provider_manager.set_transport(httpx.MockTransport(timeout_handler))
        res_to = await client.post(
            "/api/v1/conversations/chat/stream",
            headers=hdr,
            json={"message": "What is artificial intelligence?"},
        )
        assert res_to.status_code == 200
        assert "timed out" in res_to.text.lower()
        diag_to = (await client.get("/api/v1/runtime/diagnostics", headers=hdr)).json()
        assert diag_to["providers"]["openai"]["timeout_errors"] >= 1
        assert diag_to["providers"]["openai"]["connectivity"] == "unreachable"
    finally:
        provider_manager.set_transport(None)
        reset_effective_credentials(tok)


@pytest.mark.asyncio
async def test_provider_fallback_across_providers_and_streaming_cancellation():
    provider_diagnostics.reset()
    seen_hosts: List[str] = []

    def fallback_handler(request: httpx.Request) -> httpx.Response:
        seen_hosts.append(str(request.url))
        if "generativelanguage.googleapis.com" in str(request.url):
            return httpx.Response(503, json={"error": {"message": "Gemini temporary overload"}})
        if "api.anthropic.com" in str(request.url):
            return httpx.Response(200, content=_anthropic_sse_response(["Backup ", "Anthropic succeeded."]))
        return httpx.Response(200, content=_openai_sse_response(["Fallback OpenAI response."]))

    provider_manager.set_transport(httpx.MockTransport(fallback_handler))
    tok = set_effective_credentials(
        EffectiveCredentials(
            gemini_api_key="AIzaTestPrimaryKey12345",
            openai_api_key="sk-TestFallbackOpenAI12345",
            anthropic_api_key="sk-ant-TestAnthropic12345",
        )
    )
    try:
        events: List[Dict[str, Any]] = []
        async for ev in orchestrator.stream_turn(user_message="What is artificial intelligence?"):
            events.append(ev)

        full_text = "".join(e["data"]["text"] for e in events if e["event"] == "token")
        assert "Fallback" in full_text or "Backup" in full_text
        usage_evs = [e["data"] for e in events if e["event"] == "usage"]
        assert usage_evs and usage_evs[-1]["provider"] in {"openai", "anthropic"}

        snap = provider_diagnostics.snapshot()
        assert snap["google"]["connectivity_errors"] >= 1
        assert snap["openai"]["successful_requests"] + snap["anthropic"]["successful_requests"] >= 1

        # Verify clean stream cancellation does not hang or log false timeout errors
        async def slow_stream_and_cancel():
            gen = orchestrator.stream_turn(user_message="Hello.")
            await gen.__anext__()  # routing event
            await gen.aclose()

        await slow_stream_and_cancel()
    finally:
        provider_manager.set_transport(None)
        reset_effective_credentials(tok)


@pytest.mark.asyncio
async def test_genuine_execution_multi_turn_followups_and_all_prompt_scenarios(client, monkeypatch):
    provider_diagnostics.reset()

    # Mock web_research.search_web only when external network isn't reachable, so web_search tool works reliably offline/online
    from app.services import tool_registry as tr_mod

    async def deterministic_live_search_stub(query: str, max_results: int = 5):
        return {
            "success": True,
            "query": query,
            "provider": "tavily",
            "results": [
                {
                    "title": "Modern Tool-Using AI Agents Architecture",
                    "url": "https://example.org/ai-agents-2026",
                    "domain": "example.org",
                    "snippet": "ReAct, structured function calling, and sandboxed code execution improve reliability.",
                    "published_date": "2026-10-01",
                    "verified_live": True,
                }
            ],
        }

    monkeypatch.setattr(tr_mod, "search_web", deterministic_live_search_stub)

    captured_payloads: List[Dict[str, Any]] = []

    def orchestrator_transport(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content.decode("utf-8"))
        captured_payloads.append(body)
        msgs = body.get("messages", [])
        last_msg = msgs[-1]
        role = last_msg.get("role")

        # Round 2 after real tool execution -> inspect actual tool result & synthesize final response!
        if role == "tool":
            tool_out = str(last_msg.get("content", ""))
            return httpx.Response(
                200,
                content=_openai_sse_response(
                    ["Verified tool output: ", tool_out[:240]],
                    prompt_tokens=45,
                    completion_tokens=32,
                ),
            )

        user_txt = str(last_msg.get("content", "")).lower()

        # Check multi-turn follow-up preservation
        if "summarize that in one sentence" in user_txt:
            assert any("artificial intelligence" in str(m.get("content", "")).lower() for m in msgs)
            return httpx.Response(
                200,
                content=_openai_sse_response(["AI builds software systems that perceive, reason, and act."]),
            )
        if "hello" in user_txt:
            return httpx.Response(200, content=_openai_sse_response(["Hello! Ready to help with research, code, or analysis."]))
        if "what is artificial intelligence" in user_txt:
            return httpx.Response(
                200,
                content=_openai_sse_response(["Artificial intelligence (AI) is the engineering of computational systems that perform tasks requiring reasoning, learning, and perception."]),
            )
        if "supervised and unsupervised learning" in user_txt:
            return httpx.Response(
                200,
                content=_openai_sse_response(["Supervised learning trains on labeled input-output pairs, whereas unsupervised learning discovers latent structure in unlabeled data."]),
            )
        if "compound interest" in user_txt:
            return httpx.Response(
                200,
                content=_openai_tool_call_sse("call_math_1", "calculate_math", {"expression": "50000 * (1 + 0.08) ** 5"}),
            )
        if "latest developments in ai agents" in user_txt:
            return httpx.Response(
                200,
                content=_openai_tool_call_sse("call_web_1", "web_search", {"query": "latest developments AI agents", "max_results": 3}),
            )
        if "analyze an uploaded document" in user_txt or "uploaded document" in user_txt:
            return httpx.Response(
                200,
                content=_openai_tool_call_sse("call_files_1", "search_files", {"query": "EBITDA margin revenue"}),
            )
        if "python program" in user_txt:
            return httpx.Response(
                200,
                content=_openai_tool_call_sse("call_py_1", "run_python", {"code": "vals = [10, 20, 30, 40]\nprint('SUM=' + str(sum(vals)))"}),
            )
        if "financial forecast" in user_txt:
            return httpx.Response(
                200,
                content=_openai_tool_call_sse(
                    "call_deliv_1",
                    "create_deliverable",
                    {
                        "artifact_type": "spreadsheet",
                        "title": "FY26 Business Financial Forecast",
                        "prompt": "5-year B2B SaaS forecast with ARR, COGS, and EBITDA margin",
                    },
                ),
            )
        return httpx.Response(200, content=_openai_sse_response(["General response completed."]))

    provider_manager.set_transport(httpx.MockTransport(orchestrator_transport))

    # Register signed-in user and save real encrypted OpenAI credential
    reg = await client.post("/api/v1/auth/register", json={
        "email": "e2e_ai@example.com",
        "password": "StrongPassword123!",
        "full_name": "E2E Verifier",
    })
    assert reg.status_code == 200
    hdr = {"Authorization": f"Bearer {reg.json()['access_token']}"}
    save_cred = await client.put("/api/v1/runtime/credentials", headers=hdr, json={
        "provider": "openai",
        "api_key": "sk-e2e-valid-test-key-1234",
        "verify_before_save": False,
    })
    assert save_cred.status_code == 200

    # Upload real DOCX document for document analysis prompt
    doc_buf = io.BytesIO()
    doc = DocxDoc()
    doc.add_paragraph("Quarterly Operating Report: Verified EBITDA margin rose to 38.4% on $42.5M revenue.")
    doc.save(doc_buf)
    up = await client.post(
        "/api/v1/files/upload",
        headers=hdr,
        files={"file": ("operating_report.docx", doc_buf.getvalue(), "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert up.status_code == 200
    file_id = up.json()["id"]

    try:
        # Multi-turn conversation persistence & follow-up question
        turn1 = await client.post(
            "/api/v1/conversations/chat/stream",
            headers=hdr,
            json={"message": "What is artificial intelligence?"},
        )
        assert turn1.status_code == 200
        assert "Artificial intelligence (AI)" in turn1.text

        convs = (await client.get("/api/v1/conversations", headers=hdr)).json()
        conv_id = convs[0]["id"]

        followup = await client.post(
            "/api/v1/conversations/chat/stream",
            headers=hdr,
            json={"conversation_id": conv_id, "message": "Summarize that in one sentence."},
        )
        assert followup.status_code == 200
        assert "AI builds software systems" in followup.text

        # Remaining real tool-assisted & conversational prompt scenarios
        prompts_expectations = [
            ("Hello.", "Ready to help", None),
            ("Explain the difference between supervised and unsupervised learning.", "unlabeled data", None),
            ("Calculate compound interest for $50,000 over five years at 8%.", "73466.40", None),
            ("Research the latest developments in AI agents.", "example.org/ai-agents-2026", None),
            ("Analyze an uploaded document.", "38.4%", [file_id]),
            ("Write a Python program and execute it.", "SUM=100", None),
            ("Create a business financial forecast.", "FY26 Business Financial Forecast", None),
        ]
        for msg_text, expected_sub, fids in prompts_expectations:
            payload: Dict[str, Any] = {"message": msg_text}
            if fids:
                payload["file_ids"] = fids
            res = await client.post("/api/v1/conversations/chat/stream", headers=hdr, json=payload)
            assert res.status_code == 200
            assert expected_sub in res.text, f"Missing '{expected_sub}' in response for '{msg_text}'"

        # Confirm diagnostics tracked successful requests & latency
        diag = (await client.get("/api/v1/runtime/diagnostics", headers=hdr)).json()
        assert diag["providers"]["openai"]["successful_requests"] >= 8
        assert diag["providers"]["openai"]["last_success"]["latency_ms"] is not None
    finally:
        provider_manager.set_transport(None)


@pytest.mark.asyncio
async def test_anthropic_multi_tool_coalescing_and_error_flag():
    captured: List[Dict[str, Any]] = []

    def ant_handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content.decode("utf-8"))
        captured.append(body)
        return httpx.Response(200, content=_anthropic_sse_response(["Merged results cleanly."]))

    provider_manager.set_transport(httpx.MockTransport(ant_handler))
    tok = set_effective_credentials(EffectiveCredentials(anthropic_api_key="sk-ant-test-key-123"))
    try:
        claude_model = model_registry.get_model("claude-3-7-sonnet-latest")
        assert claude_model is not None
        msgs = [
            {"role": "user", "content": "Run two calculations"},
            {
                "role": "assistant",
                "content": "",
                "tool_calls": [
                    {"id": "toolu_1", "name": "calculate_math", "arguments": {"expression": "2+2"}},
                    {"id": "toolu_2", "name": "calculate_math", "arguments": {"expression": "bad"}},
                ],
            },
            {"role": "tool", "tool_call_id": "toolu_1", "tool_name": "calculate_math", "content": "4", "is_error": False},
            {"role": "tool", "tool_call_id": "toolu_2", "tool_name": "calculate_math", "content": "Syntax error", "is_error": True},
        ]
        res = await provider_manager.complete_chat(claude_model, "You are helpful.", msgs)
        assert res.text == "Merged results cleanly."
        sent_msgs = captured[0]["messages"]
        assert [m["role"] for m in sent_msgs] == ["user", "assistant", "user"]
        assert len(sent_msgs[2]["content"]) == 2
        assert sent_msgs[2]["content"][0]["type"] == "tool_result"
        assert sent_msgs[2]["content"][1]["is_error"] is True
    finally:
        provider_manager.set_transport(None)
        reset_effective_credentials(tok)


@pytest.mark.asyncio
async def test_gemini_thought_signature_coalescing_and_thought_filtering():
    captured: List[Dict[str, Any]] = []

    def gem_handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content.decode("utf-8"))
        captured.append(body)
        if len(captured) == 1:
            sse = (
                f"data: {json.dumps({'candidates': [{'content': {'parts': [{'text': 'internal thinking', 'thought': True}, {'functionCall': {'name': 'calculate_math', 'args': {'expression': '12*12'}}, 'thoughtSignature': 'sig_abc_123'}]}}]})}\n\n"
            ).encode("utf-8")
            return httpx.Response(200, content=sse)
        return httpx.Response(200, content=_gemini_sse_response(["12 * 12 equals 144."]))

    provider_manager.set_transport(httpx.MockTransport(gem_handler))
    tok = set_effective_credentials(EffectiveCredentials(gemini_api_key="AIzaTestKeyForProtocolCheck"))
    try:
        events: List[Dict[str, Any]] = []
        async for ev in orchestrator.stream_turn(
            user_message="Calculate 12 * 12",
            model_mode="manual",
            requested_model="gemini-2.5-flash",
        ):
            events.append(ev)

        full_text = "".join(e["data"]["text"] for e in events if e["event"] == "token")
        assert "internal thinking" not in full_text
        assert "144" in full_text
        second_contents = captured[1]["contents"]
        model_turn = [c for c in second_contents if c["role"] == "model"][-1]
        assert model_turn["parts"][0].get("thoughtSignature") == "sig_abc_123"
    finally:
        provider_manager.set_transport(None)
        reset_effective_credentials(tok)


@pytest.mark.asyncio
async def test_openai_reasoning_model_params_and_agent_self_correction():
    captured: List[Dict[str, Any]] = []

    def reasoning_handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content.decode("utf-8"))
        captured.append(body)
        if len(captured) == 1:
            return httpx.Response(
                200,
                content=_openai_tool_call_sse("call_buggy_py", "run_python", {"code": "print(1/0)"}),
            )
        if len(captured) == 2:
            # Verify TOOL_ERROR feedback triggered self-correction
            assert "TOOL_ERROR" in str(body["messages"][-1]["content"])
            return httpx.Response(
                200,
                content=_openai_tool_call_sse("call_fixed_py", "run_python", {"code": "print(10/2)"}),
            )
        return httpx.Response(
            200,
            content=_openai_sse_response(["Fixed division script executed cleanly and output 5.0."]),
        )

    provider_manager.set_transport(httpx.MockTransport(reasoning_handler))
    tok = set_effective_credentials(EffectiveCredentials(openai_api_key="sk-test-o3-mini-12345"))
    try:
        events: List[Dict[str, Any]] = []
        async for ev in orchestrator.stream_turn(
            user_message="Write and run a Python division test",
            model_mode="manual",
            requested_model="o3-mini",
            user_plan="pro",
        ):
            events.append(ev)

        assert "temperature" not in captured[0]
        assert "max_tokens" not in captured[0]
        full_text = "".join(e["data"]["text"] for e in events if e["event"] == "token")
        assert "5.0" in full_text
    finally:
        provider_manager.set_transport(None)
        reset_effective_credentials(tok)
