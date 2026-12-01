import io
import json
import pytest
from httpx import AsyncClient, ASGITransport
from openpyxl import Workbook
from docx import Document as DocxDoc

from app.config import settings
from app.main import app
from app.runtime.router import model_router
from app.runtime.providers import provider_manager
from app.runtime.model_registry import model_registry
from app.services.crypto_service import encrypt_secret, decrypt_secret, mask_secret
from app.tools.code_sandbox import execute_python_sandbox, safe_eval_math
from app.tools.web_research import is_safe_public_url


@pytest.mark.asyncio
async def test_router_task_classification_and_plan_gating(monkeypatch):
    # Test pure classification across modalities & general requests
    assert model_router.classify_task("Hello, how are you?") == "simple_chat"
    assert model_router.classify_task("Debug this TypeScript async function\n```ts\nconst x = 1;\n```") == "coding"
    assert model_router.classify_task("Inspect this image", attachments=[{"file_name": "ui.png", "mime_type": "image/png"}]) == "vision"
    assert model_router.classify_task("Summarize recording", attachments=[{"file_name": "call.mp3", "mime_type": "audio/mpeg"}]) == "audio"
    assert model_router.classify_task("Analyze anomalies in this csv", attachments=[{"file_name": "sales.csv", "mime_type": "text/csv"}]) == "data_analysis"
    assert model_router.classify_task("Search the web for latest Python release") == "research"
    assert model_router.classify_task("Compare trade-offs and evaluate both architectures step by step") == "complex_reasoning"

    # Unconfigured env reports unconfigured cleanly without lying
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
    monkeypatch.setattr(settings, "OPENAI_API_KEY", "")
    monkeypatch.setattr(settings, "ANTHROPIC_API_KEY", "")
    monkeypatch.setattr(settings, "XAI_API_KEY", "")
    monkeypatch.setattr(settings, "COMPATIBLE_BASE_URL", "")
    unconf = model_router.select_model("Write a merge sort in Python")
    assert unconf.selected_model is None
    assert unconf.mode == "unconfigured"

    # Configured env routes reasoning/coding and respects plan gating
    monkeypatch.setattr(settings, "OPENAI_API_KEY", "sk-test-fake-key")
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "gem-test-fake-key")
    routed_free = model_router.select_model("Write a merge sort", mode="manual", requested_model="o3-mini", user_plan="free")
    assert routed_free.selected_model is not None
    assert routed_free.selected_model.id != "o3-mini"
    assert routed_free.downgraded is True

    routed_pro = model_router.select_model("Write a merge sort", mode="manual", requested_model="o3-mini", user_plan="pro")
    assert routed_pro.selected_model is not None
    assert routed_pro.selected_model.id == "o3-mini"


def test_provider_message_conversion_and_capabilities():
    msgs = [
        {"role": "user", "content": "Look at this chart", "images": [{"mime_type": "image/png", "base64_data": "AAAA"}]},
        {"role": "assistant", "content": "", "tool_calls": [{"id": "c1", "name": "calculate_math", "arguments": {"expression": "2+2"}}]},
        {"role": "tool", "tool_call_id": "c1", "content": "4"},
    ]
    converted = provider_manager._convert_messages_openai("You are Lumine.", msgs)
    assert converted[0]["role"] == "system"
    assert isinstance(converted[1]["content"], list)
    assert converted[2]["tool_calls"][0]["function"]["name"] == "calculate_math"
    assert converted[3]["role"] == "tool"
    assert len(model_registry.list_models()) >= 9


def test_isolated_python_sandbox_and_security():
    # 1. Valid execution + matplotlib chart artifact capture
    code = (
        "import matplotlib.pyplot as plt\n"
        "plt.plot([1, 2, 3], [2, 4, 6])\n"
        "plt.savefig('line.png')\n"
        "print('PLOT_DONE', sum([2, 4, 6]))\n"
    )
    res = execute_python_sandbox(code)
    assert res.success is True
    assert "PLOT_DONE 12" in res.stdout
    assert any(f["file_name"] == "line.png" for f in res.generated_files)

    # 2. Blocked module imports
    blocked_sub = execute_python_sandbox("import subprocess\nsubprocess.run(['whoami'])")
    assert blocked_sub.success is False
    assert blocked_sub.blocked_reason is not None

    blocked_sock = execute_python_sandbox("import socket\nsocket.socket()")
    assert blocked_sock.success is False

    # 3. Safe AST math DoS protection
    assert safe_eval_math("(1400 * 1.25) / 2")["result"] == 875.0
    dos_math = safe_eval_math("9 ** 99999999")
    assert dos_math["success"] is False


def test_ssrf_url_guard():
    assert is_safe_public_url("https://example.org/data")[0] is True
    assert is_safe_public_url("http://127.0.0.1:8001/health")[0] is False
    assert is_safe_public_url("http://169.254.169.254/latest/meta-data")[0] is False
    assert is_safe_public_url("file:///etc/passwd")[0] is False


@pytest.mark.asyncio
async def test_multi_tenant_isolation_files_memory_exports_and_conversations(client):
    # Register User A and User B
    reg_a = await client.post("/api/v1/auth/register", json={
        "email": "tenant_a@example.com",
        "password": "StrongPassword123!",
        "full_name": "Tenant A",
    })
    assert reg_a.status_code == 200
    tok_a = reg_a.json()["access_token"]
    hdr_a = {"Authorization": f"Bearer {tok_a}"}

    reg_b = await client.post("/api/v1/auth/register", json={
        "email": "tenant_b@example.com",
        "password": "StrongPassword123!",
        "full_name": "Tenant B",
    })
    assert reg_b.status_code == 200
    tok_b = reg_b.json()["access_token"]
    hdr_b = {"Authorization": f"Bearer {tok_b}"}

    # Create workspace project for User A
    ws_a = (await client.get("/api/v1/workspaces", headers=hdr_a)).json()[0]["id"]
    proj_a = (await client.post("/api/v1/projects", headers=hdr_a, json={
        "workspace_id": ws_a,
        "name": "Confidential Project Alpha",
    })).json()["id"]

    # Upload real DOCX for User A
    doc_buf = io.BytesIO()
    d = DocxDoc()
    d.add_paragraph("Secret Acquisition Codeword: AURORA-7788 projected margin 71%.")
    d.save(doc_buf)
    doc_buf.seek(0)

    up_res = await client.post(
        "/api/v1/files/upload",
        headers=hdr_a,
        files={"file": ("secret_brief.docx", doc_buf.getvalue(), "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
        data={"project_id": proj_a},
    )
    assert up_res.status_code == 200
    assert "Parsed DOCX" in up_res.json()["extracted_summary"]

    # Verify User A can retrieve their own uploaded document
    search_a = await client.post("/api/v1/files/search", headers=hdr_a, json={"query": "AURORA-7788 margin"})
    assert search_a.status_code == 200
    assert len(search_a.json()["hits"]) >= 1
    assert "AURORA-7788" in search_a.json()["hits"][0]["content"]

    # Verify User B CANNOT retrieve User A's file chunks
    search_b = await client.post("/api/v1/files/search", headers=hdr_b, json={"query": "AURORA-7788 margin"})
    assert search_b.status_code == 200
    assert len(search_b.json()["hits"]) == 0

    # Verify User B CANNOT write export artifacts into User A's project
    forged_export = await client.post("/api/v1/export/pdf", headers=hdr_b, json={
        "project_id": proj_a,
        "title": "Hijack Test",
        "sections": [{"heading": "H1", "content": "Test", "key_points": []}],
    })
    assert forged_export.status_code == 403

    # Verify Memory CRUD for User A & isolation from User B
    mem_add = await client.post("/api/v1/memory", headers=hdr_a, json={
        "category": "preference",
        "content": "Always present financial tables in millions USD.",
    })
    assert mem_add.status_code == 200
    mem_id = mem_add.json()["id"]
    assert len((await client.get("/api/v1/memory", headers=hdr_b)).json()) == 0
    await client.patch(f"/api/v1/memory/{mem_id}", headers=hdr_a, json={"content": "Always report figures in EUR millions."})
    assert "EUR" in (await client.get("/api/v1/memory", headers=hdr_a)).json()[0]["content"]

    # Verify Conversation management (create, search, rename, pin, branch)
    conv = (await client.post("/api/v1/conversations", headers=hdr_a, json={
        "title": "Alpha Architecture Review",
        "initial_message": "First message in thread",
    })).json()
    cid = conv["id"]

    patched = await client.patch(f"/api/v1/conversations/{cid}", headers=hdr_a, json={"is_pinned": True, "title": "Pinned Architecture"})
    assert patched.status_code == 200
    assert patched.json()["is_pinned"] is True

    searched = await client.get("/api/v1/conversations?search=Pinned", headers=hdr_a)
    assert len(searched.json()) == 1

    branched = await client.post(f"/api/v1/conversations/{cid}/branch", headers=hdr_a, json={"title": "Alt Path"})
    assert branched.status_code == 200
    assert branched.json()["parent_conversation_id"] == cid


def test_crypto_secret_encryption_and_masking():
    raw = "AIzaSyTestSecretCredentialValue9876"
    encrypted = encrypt_secret(raw)
    assert encrypted != raw
    assert raw not in encrypted
    assert decrypt_secret(encrypted) == raw
    masked = mask_secret(raw)
    assert masked == "AIza...9876"
    assert raw not in masked


@pytest.mark.asyncio
async def test_user_provider_credentials_crud_isolation_and_session_override(client):
    reg_a = await client.post("/api/v1/auth/register", json={
        "email": "cred_a@example.com",
        "password": "StrongPassword123!",
        "full_name": "Cred User A",
    })
    assert reg_a.status_code == 200
    hdr_a = {"Authorization": f"Bearer {reg_a.json()['access_token']}"}

    reg_b = await client.post("/api/v1/auth/register", json={
        "email": "cred_b@example.com",
        "password": "StrongPassword123!",
        "full_name": "Cred User B",
    })
    assert reg_b.status_code == 200
    hdr_b = {"Authorization": f"Bearer {reg_b.json()['access_token']}"}

    secret_openai = "sk-test-secret-credential-9999"
    save_openai = await client.put("/api/v1/runtime/credentials", headers=hdr_a, json={
        "provider": "openai",
        "api_key": secret_openai,
        "verify_before_save": False,
    })
    assert save_openai.status_code == 200
    assert save_openai.json()["key_hint"] == "sk-t...9999"
    assert secret_openai not in json.dumps(save_openai.json())

    save_compat = await client.put("/api/v1/runtime/credentials", headers=hdr_a, json={
        "provider": "compatible",
        "base_url": "http://localhost:11434/v1",
        "model_name": "llama3.2",
        "api_key": "",
        "verify_before_save": False,
    })
    assert save_compat.status_code == 200

    # User A sees encrypted credentials masked and models enabled
    creds_a = await client.get("/api/v1/runtime/credentials", headers=hdr_a)
    assert creds_a.status_code == 200
    assert "openai" in creds_a.json()["saved_credentials"]
    assert secret_openai not in creds_a.text

    models_a = await client.get("/api/v1/runtime/models", headers=hdr_a)
    assert models_a.status_code == 200
    assert models_a.json()["any_configured"] is True
    compat_models = [m for m in models_a.json()["models"] if m["provider"] == "compatible"]
    assert compat_models and compat_models[0]["id"] == "llama3.2" and compat_models[0]["is_configured"] is True

    # User B must remain isolated from User A's credentials
    creds_b = await client.get("/api/v1/runtime/credentials", headers=hdr_b)
    assert creds_b.status_code == 200
    assert creds_b.json()["saved_credentials"] == {}

    models_b = await client.get("/api/v1/runtime/models", headers=hdr_b)
    assert models_b.status_code == 200
    assert models_b.json()["any_configured"] is False

    # Guest caller with session header override sees compatible model dynamically
    sess_hdr = {
        "X-Lumine-Provider-Credentials": json.dumps({
            "compatible_base_url": "http://localhost:11434/v1",
            "compatible_model": "qwen2.5:14b",
        })
    }
    models_guest = await client.get("/api/v1/runtime/models", headers=sess_hdr)
    assert models_guest.status_code == 200
    assert models_guest.json()["any_configured"] is True
    assert any(m["id"] == "qwen2.5:14b" and m["is_configured"] for m in models_guest.json()["models"])

    route_guest = await client.post("/api/v1/runtime/route", headers=sess_hdr, json={
        "prompt": "Summarize Q3 SaaS net retention metrics",
        "mode": "auto",
    })
    assert route_guest.status_code == 200
    assert route_guest.json()["selected_model"] == "qwen2.5:14b"

    # Delete removes persisted credentials cleanly
    del_res = await client.delete("/api/v1/runtime/credentials/openai", headers=hdr_a)
    assert del_res.status_code == 200
    del_compat = await client.delete("/api/v1/runtime/credentials/compatible", headers=hdr_a)
    assert del_compat.status_code == 200
    models_a_after = await client.get("/api/v1/runtime/models", headers=hdr_a)
    assert models_a_after.json()["any_configured"] is False


@pytest.mark.asyncio
async def test_credential_verification_graceful_errors(client):
    empty_res = await client.post("/api/v1/runtime/credentials/test", json={
        "provider": "google",
        "api_key": "",
    })
    assert empty_res.status_code == 200
    assert empty_res.json()["valid"] is False

    bad_url_res = await client.post("/api/v1/runtime/credentials/test", json={
        "provider": "compatible",
        "base_url": "ftp://invalid-endpoint",
    })
    assert bad_url_res.status_code == 200
    assert bad_url_res.json()["valid"] is False

    closed_port_res = await client.post("/api/v1/runtime/credentials/test", json={
        "provider": "compatible",
        "base_url": "http://127.0.0.1:59999/v1",
    })
    assert closed_port_res.status_code == 200
    assert closed_port_res.json()["valid"] is False
    assert "Connection failed" in closed_port_res.json()["message"]
