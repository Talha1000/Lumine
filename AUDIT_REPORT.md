# LUMINE REPOSITORY AUDIT & ARCHITECTURAL ASSESSMENT

**Date**: November 30, 2026  
**Auditor**: Principal Product Architect & Staff AI Systems Engineer  
**Scope**: Full stack inspection of `Lumine` codebase (backend, frontend, database, AI orchestration, exports, tests)

---

## 1. Existing Functionality (What Genuinely Works)

- **Authentication & User Management**: FastAPI JWT-based authentication (`/api/v1/auth/register`, `/login`, `/me`) with bcrypt password hashing and token validation.
- **Subscription & Credit Metering**: Multi-tier billing schema (`free`, `plus`, `pro`, `enterprise`) with server-side credit tracking (`consume_credits`, `check_user_entitlement`), plan models, and transaction logging.
- **Office Deliverable Synthesizers**: Real Python export engines in `app/services/export_service.py` using:
  - `python-docx`: Generates genuine formatted Microsoft Word (`.docx`) files with callout tables, typography hierarchy, and bullet lists.
  - `python-pptx`: Generates 16:9 widescreen PowerPoint (`.pptx`) decks with slide layouts, shapes, and speaker notes.
  - `openpyxl`: Generates multi-worksheet Excel (`.xlsx`) workbooks with styled headers, borders, and numerical cells.
  - `reportlab`: Generates clean printable PDF documents.
- **Deterministic Deliverable Synthesis Engine**: `app/services/demo_engine.py` provides high-fidelity, structured business deliverables (documents, pitch decks, multi-sheet financial models, diagrams, CSV audits) when an external API key is absent.
- **Basic Project & Workspace CRUD**: Database models and API endpoints for workspaces and projects.
- **FastAPI Backend Test Suite**: 11 pytest unit tests in `tests/test_ai_and_exports.py`, `tests/test_auth.py`, and `tests/test_billing.py` passing 100%.

---

## 2. Broken, Superficial, or Incomplete Functionality

- **Stateless Generator Architecture**: The workspace currently operates as isolated form tabs (Document Studio, Presentation Creator, Financial Modeler, Visual Architect) instead of an integrated, conversation-first dynamic workspace.
- **No Conversation & Message Persistence**: The database lacks `conversations` and `messages` tables. User prompts and AI replies are not saved across sessions.
- **No Server-Sent Events (SSE) Streaming**: All AI endpoints currently use blocking request/response HTTP POST rather than live token streaming.
- **No Reusable Artifact Architecture**: Deliverables are rendered as one-off custom states inside specific studio components rather than adhering to a unified, versioned, polymorphic `Artifact` model (Document, Presentation, Spreadsheet, Diagram, Chart, Research Report).
- **Hardcoded Gemini 1.5 Model String**: `config.py` references `gemini-1.5-flash` rather than current production models (`gemini-2.5-flash` / `gemini-3.5-flash-lite`).
- **Research Capability Was Simulated**: External market research and citations lacked a real research tool execution engine with verified source URL harvesting.

---

## 3. Architectural Weaknesses

1. **Disconnected Modalities**: The conversational AI, document generation, pitch deck creation, financial modeling, and diagramming are not unified in a split-screen canvas (conversation on the left, interactive artifact canvas on the right).
2. **Missing Tool Registry**: Tools are executed as hardcoded branches in `gemini_provider.py` rather than through an observable, typed, permission-aware Tool Execution Engine.
3. **No Dynamic Artifact State Management**: When a user switches tabs, unsaved deliverable state in memory is reset. Artifacts must be first-class database entities with active version history and undo/redo capabilities.
4. **Single-Response Bottleneck**: Complex business tasks (such as a 10-slide deck or 3-year model) require multi-stage planning, outline generation, and structured drafting, not an all-or-nothing single prompt call.

---

## 4. Security & Reliability Risks

1. **JWT Secret in Default Config**: `config.py` contains a fallback string for development. Production must strictly enforce a cryptographically secure environment variable.
2. **File System Storage without Quota Ceiling**: Uploaded files and generated export binaries are stored in local `./storage/` folders without per-tenant disk quota enforcement.
3. **Unsanitized Ingestion of Raw CSV Strings**: Large or malicious CSV inputs in spreadsheet analysis need strict row/column count limits and memory bounds.
4. **Error Transparency**: When an upstream LLM call fails, errors should be gracefully reported with clear retry/recovery options rather than opaque fallbacks.

---

## 5. Dependencies to Update or Add

- Add `google-genai` SDK or official current Gemini interactions client.
- Add Server-Sent Events (`sse-starlette` or native FastAPI `StreamingResponse`) for real-time text and tool execution token streaming.
- Frontend: Ensure responsive split-pane layout controls (resizable panels via CSS/flex or pointer events) without heavy bloat.

---

## 6. Features Worth Preserving

- The real binary export engines (`python-docx`, `python-pptx`, `openpyxl`, `reportlab`) in `export_service.py`.
- The multi-tier subscription and credit governance architecture (`app/services/billing_service.py`).
- The calm, confident visual identity (the Lumine Aperture mark, neutral palette, and distraction-free typography).
- The deterministic benchmark generator (as an isolated, clearly disclosed offline/demo fallback).

---

## 7. Features That Need Replacement

- **Replace Isolated Studio Forms**: Replace with a dynamic split-pane workspace featuring an interactive streaming conversation engine on the left and a polymorphic Artifact Canvas on the right.
- **Replace Stateless Endpoints**: Implement conversational persistence (`Conversation`, `Message`, `Artifact`, `ArtifactVersion`).
- **Replace Static Prompt Box on Homepage**: Replace with an interactive live product showcase where users can see and test real artifact generation with streaming execution.
- **Implement Real Tool Registry & Research Engine**: Provide verifiable external web search, mathematical calculation, and file analysis tools with real citations.
