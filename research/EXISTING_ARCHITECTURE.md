# Existing Lumine Architecture (Commit `e99372f`)

## 1. High-Level Topology

```text
Browser (Next.js 14 App Router)
  ├── /            Landing & narrative product showcase
  ├── /login       JWT auth login
  ├── /register    Account creation + Starter workspace/plan provisioning
  └── /workspace   Main AI Assistant + Split Artifact Canvas + Work Board + Studios
        │
        ▼ (Same-origin /api/v1/* & /health/* via Vercel rewrites or local proxy)
FastAPI Backend (`backend/app/main.py` / `backend/main.py`)
  ├── Middleware: SlidingWindowRateLimiter + CORSMiddleware
  ├── Routers: auth, workspaces, projects, conversations, ai, artifacts,
  │            export, billing, runtime, files, memory, tools
  ├── Credential Resolver (`runtime/credentials.py`)
  │     Priority: 1) X-Lumine-Provider-Credentials header
  │               2) Fernet-encrypted UserProviderCredential DB row
  │               3) Process env / backend/.env (`app/config.py`)
  ├── Orchestrator (`runtime/orchestrator.py`)
  │     ├── Context Engine (`services/context_engine.py`): history window, summary, UserMemory, file RAG
  │     ├── Model Router (`runtime/router.py` + `model_registry.py`)
  │     ├── Provider Manager (`runtime/providers.py`): OpenAI, Anthropic, Gemini, xAI, Compatible
  │     └── Tool Registry (`services/tool_registry.py`): Python sandbox, AST math, Pandas, web search/fetch, files, exports
  └── Persistence (`app/database.py`): Async SQLAlchemy -> SQLite locally /tmp on Vercel or PostgreSQL via DATABASE_URL
```

---

## 2. Backend Module Map

### Entrypoints & Configuration
- `backend/main.py`: Re-exports `app` from `app.main` for Vercel Python entrypoint (`vercel.json`).
- `backend/app/main.py`: Registers lifespan DB creation + SQLite additive migrations, middleware, 12 API routers under `/api/v1`, `/health`, and `/health/providers`.
- `backend/app/config.py`: `Settings(BaseSettings)` reading `(".env", "backend/.env", "../.env")` for security (`SECRET_KEY`), DB (`DATABASE_URL`), storage paths (`/tmp/lumine_storage` when `VERCEL` env var is set), timeouts (`AI_REQUEST_TIMEOUT_SECONDS`), and configurable model IDs (`AI_DEFAULT_MODEL`, `AI_FALLBACK_MODEL`, `GEMINI_MODEL`, `OPENAI_MODEL`, `ANTHROPIC_MODEL`, `XAI_MODEL`, `COMPATIBLE_MODEL`).

### Runtime Layer (`backend/app/runtime/`)
- `credentials.py`: `EffectiveCredentials` `ContextVar` and `bind_request_credentials` FastAPI dependency. Propagated inside async SSE generator (`conversations.py`) via explicit `try/finally`.
- `model_registry.py`: Catalog of Gemini, OpenAI, Anthropic, xAI, and dynamic `compatible` capabilities (`supports_tools`, `supports_vision`, `supports_audio_input`, `context_window`, `min_plan_tier`, costs).
- `router.py`: Regex/heuristic task classifier (`simple_chat`, `coding`, `vision`, `audio`, `long_context`, `data_analysis`, `research`, `deliverable`, `complex_reasoning`) + plan-tier and modality compatibility selection + fallback chain construction.
- `providers.py`: Raw `httpx.AsyncClient` SSE stream adapters for OpenAI-family (`/chat/completions`), Anthropic (`/messages` with `tool_result` coalescing), and Google Gemini (`:streamGenerateContent?alt=sse` with `thoughtSignature` preservation). Accepts injectable `httpx.AsyncBaseTransport` for deterministic tests.
- `diagnostics.py`: Thread/async in-memory per-provider metrics (`auth_failures`, `rate_limits`, `timeout_errors`, `connectivity_errors`, `last_success`, sanitized `last_error`).
- `orchestrator.py`: Context assembly -> routing -> category-scoped tool selection -> up to 8-round tool execution & `TOOL_ERROR` self-correction -> telemetry logging (`TelemetryEvent`). Note: no standalone Lumine model inference server (`vLLM` / `TGI` / `llama.cpp` server adapter) or checkpoint registry exists yet.

### Services & Tools (`backend/app/services/`, `backend/app/tools/`)
- `ai_gateway.py`: Thin facade delegating `stream_orchestration` to `AIOrchestrator.stream_turn`.
- `gemini_provider.py` + `demo_engine.py` + `business_intelligence.py`: Studio structured generation (`/api/v1/ai/classify`, `generate/document`, `generate/presentation`, `generate/spreadsheet`, `generate/diagram`) calling `provider_manager.complete_chat`, falling back to `demo_engine.py` (`is_demo_output=True`) on unconfigured/parse failure.
- `code_sandbox.py`: Isolated temp-dir subprocess Python runner (blocks `socket`, `subprocess`, `requests`, `eval`, `exec`, `ctypes` via AST inspection) + `safe_eval_math`.
- `web_research.py`: SSRF IP/hostname guard (`is_safe_public_url`), HTML parser (`BeautifulSoup`), Tavily/Serper/Brave APIs or DuckDuckGo HTML + Wikipedia fallback.
- `file_intelligence.py`: Multipart upload validation (`MAX` plan-tiered size), text extraction (`pypdf`, `python-docx`, `openpyxl`, `python-pptx`, CSV/UTF-8), chunking (`KnowledgeChunk`), keyword/TF overlap retrieval.
- `memory_service.py`: Explicit user/project memory CRUD (`UserMemory`) + explicit `"remember that..."` auto-extraction hook.
- `export_service.py`: Generates & structurally validates `.docx`, `.pptx`, `.xlsx`, and `.pdf` deliverables.

---

## 3. Frontend Architecture (`frontend/src/`)
- `lib/api.ts`: Centralized fetch + SSE stream client attaching `Authorization: Bearer` and `X-Lumine-Provider-Credentials` headers.
- `app/workspace/page.tsx`: Coordinates `WorkspaceSidebar`, `WorkspaceHeader`, `ConversationPane`, `ArtifactCanvas`, `SpatialCanvasView`, Studio components, `TemplateLauncherModal`, and `CredentialsModal`.
- `CredentialsModal.tsx`: Accessible native `<dialog>` modal supporting live key verification (`POST /api/v1/runtime/credentials/test`), encrypted DB persistence (`PUT /api/v1/runtime/credentials`), and guest `sessionStorage` overrides.

---

## 4. Deployment & Hosting (`vercel.json`)
- Multi-service Vercel setup:
  - `frontend/` (`nextjs` framework)
  - `backend/` (`main.py` Python serverless function)
  - Rewrites: `/api/v1/:path*` -> backend, `/health` & `/health/:path*` -> backend, `/(.*)` -> frontend.
- Limitations on Vercel serverless: read-only root filesystem (storage forced to `/tmp`), short serverless execution budgets, and no persistent local database unless `DATABASE_URL` points to managed PostgreSQL.
