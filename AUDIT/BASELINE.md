# Lumine Repository Baseline Audit (Phase A)

**Branch Baseline:** `main` (`a4613b1`) -> branched to `feat/frontier-ai-runtime`  
**Audit Date:** 2026-12-02

## 1. Existing Stack & Dependencies

### Backend (`backend/`)
- **Framework:** FastAPI `>=0.111.0`, Uvicorn `>=0.30.0`, Pydantic v2 / `pydantic-settings`
- **Database & ORM:** SQLAlchemy `>=2.0.30` (async), `aiosqlite` (default local SQLite `./lumine.db`), `asyncpg` (PostgreSQL support in `app/database.py`)
- **Auth & Security:** `python-jose[cryptography]`, `passlib[bcrypt]`, `bcrypt`
- **Office & Data Libraries:** `python-docx`, `python-pptx`, `openpyxl`, `reportlab`, `pandas`
- **HTTP & Testing:** `httpx`, `pytest`, `pytest-asyncio`
- **Configured Env Credentials (verified at audit time):**
  - `GEMINI_API_KEY`: **UNSET**
  - `OPENAI_API_KEY`: **UNSET**
  - `ANTHROPIC_API_KEY`: **UNSET**
  - `XAI_API_KEY`: **UNSET**
  - `TAVILY_API_KEY` / `SERPER_API_KEY` / `BRAVE_API_KEY`: **UNSET**
  - `DATABASE_URL` / `REDIS_URL`: **UNSET**

### Frontend (`frontend/`)
- **Framework:** Next.js `14.2.5` (App Router), React `18.3.1`, TypeScript `5.5.2`
- **Styling & Animation:** Tailwind CSS `3.4.4`, `framer-motion`, `lucide-react`, `mermaid`
- **Routes:** `/` (Landing), `/login`, `/register`, `/workspace`

## 2. Existing Capability Inventory & Classification

| Capability | Current Module(s) | Honest Status at Baseline |
|---|---|---|
| JWT Auth (`/auth/register`, `/login`, `/me`) | `routers/auth.py`, `services/auth_service.py` | **Implemented & tested** (weak default `SECRET_KEY` in `config.py`) |
| Workspaces & Projects CRUD | `routers/workspaces.py`, `routers/projects.py` | **Implemented** (owner checks on CRUD, missing project ownership check in `/export` and `/ai`) |
| Subscription Plans & Credit Deduction | `routers/billing.py`, `services/billing_service.py` | **Partially implemented** (server-side plans/credits exist; `/checkout` uses `mock_card`; `/ai` and `/export` allow unauthenticated bypass; credits deducted pre-stream even on failure) |
| Conversational Streaming (`POST /conversations/chat/stream`) | `routers/conversations.py`, `services/ai_gateway.py`, `ConversationPane.tsx` | **Partially implemented** (SSE transport works; upstream calls single Gemini REST endpoint only; falls back to hardcoded template responses in `business_intelligence.py`; no stop persistence, regenerate, edit, search, rename, pin, branch, or file/image attachments) |
| Multi-provider AI Runtime & Routing | `ai_gateway.py`, `gemini_provider.py` | **Not implemented** (locked to `GEMINI_API_KEY` + single `gemini-2.5-flash` string; no OpenAI/Anthropic/xAI/compatible adapters, no capability registry, no task-complexity router) |
| Agent & Tool System | `ai_gateway.py`, `tool_registry.py` | **Simulated / Partial** (`ai_gateway.py` uses `asyncio.sleep(0.08)` and `"Consulting Agent Swarm..."` text; substring classifier only; `calculate_metrics` uses raw `eval` on regex-stripped string; no LLM function-calling loop) |
| Web Research & Citations | `tool_registry.py` (`business_research`), `global_business_knowledge.py` | **Fake / Canned** (constructs static SEC/FRED/BVP/CMS/McKinsey URLs from a hardcoded dictionary; performs zero live web search or page extraction) |
| Code Execution & Data Analysis | `services/data_analysis.py`, `tool_registry.py` | **Partially implemented** (Pandas CSV stats in `data_analysis.py` are genuine; zero general Python code-execution sandbox or chart image execution) |
| Multimodal Intelligence (Image, Audio, Video, File RAG) | `AssetFile` model only | **Not implemented** (`Paperclip` icon imported but unused; no file upload endpoint, no document parser/chunker/retriever, no vision/audio/video handling) |
| Long-Term Memory & Knowledge Engine | None | **Not implemented** (only last 10 raw messages queried for authenticated threads) |
| Deliverable Generation & Export | `services/export_service.py`, `routers/export.py` | **Implemented & tested** (`docx`, `pptx`, `xlsx`, `pdf` generation works; lacks post-export parse validation; lacks ownership check on `project_id` and download auth) |
| Workspace & Spatial Canvas | `SpatialCanvasView.tsx`, `ArtifactCanvas.tsx`, `*Studio.tsx` | **Partially implemented** (`SpatialCanvasView` is a fixed SaaS ARR slider widget unrelated to user conversations/projects/files) |
| AI Evaluation Suite | None | **Not implemented** (17 unit/API smoke tests exist; zero intelligence, reasoning, citation, safety, or multi-turn eval harness) |

## 3. Baseline Verification Command Results
- `backend`: `.\venv\Scripts\python -m pytest` -> **17 passed** (`test_ai_and_exports.py`, `test_auth.py`, `test_billing.py`, `test_conversations_artifacts.py`).
- `frontend`: `npx tsc --noEmit && npm run build` -> **passed** (`/` 19 kB, `/workspace` 39.3 kB).
