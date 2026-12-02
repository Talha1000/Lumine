# Phase 0 — Lumine Baseline System & Ownership Audit

**Audit Date:** 2026-12-02  
**Repository Commit:** `e99372f` (`main` synced with `origin/main`)  
**Production URL:** `https://lumine-nine-bay.vercel.app/`  
**Local Runtime:** `http://localhost:3000` (Next.js) + `http://127.0.0.1:8001` (FastAPI)

---

## 1. Honest Model Ownership Classification

Lumine currently operates with **zero Lumine-owned trained model weights**:

| Ownership Category | Description | Current Lumine Status |
|---|---|---|
| **1. Third-party pretrained model** | External cloud APIs (`Google`, `OpenAI`, `Anthropic`, `xAI`) or external open-weight checkpoints (`Qwen/Qwen2.5-3B-Instruct` via local Ollama) | **ACTIVE LOCALLY ONLY** (`qwen2.5:3b` via Ollama `http://localhost:11434/v1` in gitignored `backend/.env`); **UNCONFIGURED ON VERCEL** (`ai_ready: false`) |
| **2. Lumine-customized model** | LoRA / QLoRA / SFT / DPO checkpoints trained by Lumine on governed datasets | **Not yet implemented or trained** |
| **3. Lumine continued-pretrained model** | Domain/code/multilingual continued-pretraining checkpoints | **Not yet implemented or trained** |
| **4. Lumine from-scratch model** | Custom tokenizer + random-init transformer trained from zero | **Not yet implemented or trained** |
| **5. Complete Lumine AI assistant** | End-to-end assistant backed by Lumine-owned checkpoints & independent inference service | **Infrastructure partially built (API, UI, tools, memory, RAG, exports); waiting on owned model checkpoints & GPU training budget** |

---

## 2. Why Production Had `"Local Runtime Active (No External AI Model Key Configured)"` (And Current Fix State)

1. **Original Root Cause**: Before commits `c92fe25`–`e99372f`, `backend/app/runtime/orchestrator.py` fell back to deterministic Python/tool rules when no API key was present and emitted an internal setup string (`"Local Runtime Active (No External AI Model Key Configured)"` mentioning `GEMINI_API_KEY`, etc.) directly inside chat responses.
2. **Credential Reality**:
   - **Vercel Production (`https://lumine-nine-bay.vercel.app`)**: Verified live at `e99372f` via `GET /health` (`"ai_mode": "unconfigured"`) and `GET /health/providers` (`"ai_ready": false`, all 5 providers `"configured": false`). Zero server API keys are set in Vercel Environment Variables, and Vercel serverless cannot reach `localhost:11434` on the developer PC.
   - **Local Machine**: `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `XAI_API_KEY`, `TAVILY_API_KEY`, `SERPER_API_KEY`, and `BRAVE_API_KEY` remain `UNSET`. Locally, Ollama (`http://localhost:11434/v1`) serves `qwen2.5:3b` (`1.9 GB`) via `backend/.env` (`COMPATIBLE_BASE_URL`).
3. **Current Conversational Behavior (`e99372f`)**:
   - When unconfigured (e.g., Vercel right now), greetings receive a concise greeting noting no model is active, and non-greeting queries return a clean service-unavailable notice without leaking environment variable names or server diagnostics into chat.

---

## 3. Verified Subsystem Inventory (What Actually Works vs Simulated / Partial)

| Subsystem | Module(s) | Current Status | Ground Truth Details |
|---|---|---|---|
| **Authentication & Users** | `backend/app/routers/auth.py`, `services/auth_service.py`, `models/user.py` | **Working** | JWT HS256 auth + bcrypt password hashing; fallback dev `SECRET_KEY` exists in `config.py` if unset in prod. |
| **Database & Persistence** | `backend/app/database.py`, `models/*.py` | **Working (ephemeral on Vercel)** | Async SQLAlchemy + `aiosqlite` (`./lumine.db` locally; `/tmp/lumine.db` on Vercel unless `DATABASE_URL` PostgreSQL is set). |
| **Multi-Provider Adapters** | `backend/app/runtime/providers.py`, `credentials.py`, `diagnostics.py` | **Working** | SSE streaming & tool-call parsing for OpenAI (inc. `o1`/`o3`/`o4` `max_completion_tokens`), Anthropic (coalesced `tool_result` turns), Google Gemini (`thoughtSignature` preservation & `thought` filtering), xAI, OpenAI-compatible (Ollama tested live). |
| **BYOK Secrets Storage** | `crypto_service.py`, `routers/runtime.py`, `CredentialsModal.tsx` | **Working** | Fernet-encrypted `UserProviderCredential` isolated per `user_id` + guest `X-Lumine-Provider-Credentials` session header + live `POST /credentials/test` probe + native `<dialog>` UI. |
| **Provider Diagnostics** | `diagnostics.py`, `GET /health/providers`, `GET /api/v1/runtime/diagnostics` | **Working** | Tracks configured state, connectivity, `auth_failures`, `rate_limits`, `timeout_errors`, `connectivity_errors`, and `last_success` with secret redaction. |
| **Orchestrator & Tools** | `orchestrator.py`, `tool_registry.py`, `code_sandbox.py`, `web_research.py` | **Working** | Multi-turn tool loop (max 8 rounds), `TOOL_ERROR` self-correction, duplicate-call loop guard, AST-guarded subprocess Python sandbox, SSRF-guarded public web fetch/search, Pandas CSV analyzer, DOCX/PPTX/XLSX/PDF export with post-write validation. |
| **File RAG & Memory** | `file_intelligence.py`, `memory_service.py`, `context_engine.py` | **Working (keyword/hybrid, no vector embeddings yet)** | User-isolated PDF/DOCX/XLSX/PPTX/CSV parsing, untrusted `<UNTRUSTED_FILE_DATA>` wrapping, lexical/token scoring (`hybrid_search_files`) without dense vector embeddings yet. |
| **Studios & Structured Facade** | `routers/ai.py`, `services/gemini_provider.py`, `demo_engine.py`, `business_intelligence.py` | **Hybrid / Template Fallback** | Uses live LLM JSON output when available (`is_demo_output=False`), but falls back to canned keyword templates in `demo_engine.py` (`is_demo_output=True`) when unconfigured or on JSON parse failure. |
| **Subscription & Checkout** | `routers/billing.py`, `services/billing_service.py` | **Mock Checkout** | Server-side credit accounting works cleanly (no charge on failed/unconfigured chat turns), but `/billing/checkout` activates plans without a real Stripe/payment processor integration. |
| **Multimodal Generation / STT** | `image_service.py`, `audio_service.py` | **External API Only** | Requires `OPENAI_API_KEY` or `GEMINI_API_KEY`; no local Whisper/VLM/image model deployed. |
| **Training, Data Engine, Eval Lab** | `backend/evals/run_evals.py` only | **Minimal Baseline Only** | 9 smoke evals exist (`run_evals.py`); no licensed dataset ingestion/dedup/PII/contamination pipeline, no PyTorch/PEFT/DPO training code, no independent vLLM/TGI/llama.cpp Lumine serving service. |

---

## 4. Measured Hardware & Environment Baseline

Inspected directly on host `2026-12-02`:
- **OS**: Microsoft Windows 11 Home Single Language (`10.0.22621`)
- **CPU**: Intel Core i5-8250U @ 1.60 GHz (`4 cores / 8 threads`)
- **Memory**: `11.91 GB` RAM (`2.62 GB` free under active desktop + servers)
- **GPU**: Intel UHD Graphics 620 (~1 GB shared); **no NVIDIA GPU / `nvidia-smi` unavailable / no CUDA**
- **Storage**: `12.42 GB` free on `C:` (`106.22 GB` used)
- **Python**: `3.12.10` (`backend/venv`); `torch`, `transformers`, `datasets`, `peft`, `accelerate`, `bitsandbytes`, `trl`, `vllm` are **not installed**
- **Ollama**: Installed and active at `http://localhost:11434` with `qwen2.5:3b` (`1.9 GB`) pulled locally. Live CPU latency measured at `~4s` warm / `44s–148s` cold/multi-round.

---

## 5. Verification Snapshot at Audit Time

- **Backend Unit/Integration Tests (`pytest -q`)**: `33 passed in 27.41s` (unmocked unconfigured/auth/sandbox/CRUD/isolation/export/diagnostics + HTTP-mocked OpenAI/Anthropic/Gemini SSE & error-recovery flows).
- **Eval Harness (`evals/run_evals.py`)**: `9/9 passed` against live local `qwen2.5:3b` (`0` failed, `0` blocked); without local `backend/.env` keys, `8/9 passed` + `1 blocked_no_credential`.
- **Frontend (`npx tsc --noEmit; npm run build`)**: Clean build (7 static routes).
- **Live Vercel Production (`https://lumine-nine-bay.vercel.app`)**: Verified HTTP `200` on `/`, `/workspace`, `/health`, `/health/providers`; AI unconfigured (`ai_ready: false`) until cloud keys or remote inference URL are supplied.
