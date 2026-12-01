# Lumine Current & Target Architecture (Phase A)

## 1. Current Architecture Weaknesses
1. **Fragmented AI Paths:** Chat streaming (`services/ai_gateway.py`) and studio generation (`services/gemini_provider.py`) hit Gemini separately with raw `httpx` requests, duplicate system prompts, zero capability checks, and silent template substitution (`demo_engine.py` / `business_intelligence.py` marking hardcoded prose with `is_demo_output=False`).
2. **Naive Rule-Based Routing:** `ai_gateway.classify_and_plan` branches purely on keyword matching (`"slide"`, `"spreadsheet"`, `"diagram"`), then forces `business_research` on every chat prompt regardless of intent.
3. **Zero Context Engineering:** Only the latest 10 messages are passed (`Conversation` -> `Message`), with no conversation summarization, user memory, project file indexing, or hybrid retrieval.
4. **Disconnected Frontend State:** `ConversationPane.tsx` hardcodes `Gemini 2.5 Active`, has no model picker, no file/image upload composer, no edit/regenerate/retry/branch/copy/export-markdown actions, and uses inline custom Markdown regex (`parseInline`) instead of full tables, syntax-highlighted code blocks, LaTeX math, or interactive citation links. `SpatialCanvasView.tsx` renders static SaaS ARR sliders instead of live user artifacts, files, notes, and tasks.

## 2. Target Frontier Platform Architecture

### Layer 1: Provider-Independent AI Runtime (`backend/app/runtime/`)
- **Capability Registry (`model_registry.py`)**: Typed metadata for models across `openai`, `anthropic`, `google`, `xai`, and `openai_compatible` (e.g., Ollama / vLLM / OpenRouter): context window, vision, audio, structured JSON, tool calling, reasoning effort, cost per 1M input/output tokens, and live runtime availability (`configured: bool`).
- **Unified Provider Adapters (`providers.py`)**: Clean async interface (`stream_chat`, `complete_chat`, `embed`) with unified normalized tool-call & usage deltas across OpenAI Chat Completions, Anthropic Messages, Google Gemini `generateContent` / `streamGenerateContent`, xAI Grok, and OpenAI-compatible endpoints. Honest error surfacing & deterministic fallback rules.
- **Intelligent Model Router (`router.py`)**: Selects model tier (`fast`, `balanced`, `reasoning`, `coding`, `vision`, `long_context`, `research`) based on user override (`auto` vs explicit model ID), task modality, context size, and plan entitlements—emitting transparent routing telemetry without downgrading silently.
- **Execution Engine & Tool-Use Loop (`orchestrator.py`)**: Iterative LLM tool-calling observe–act–verify runtime for real tools, adaptive complexity handling (single-call direct response for simple prompts; multi-step tool loop or specialist delegation only when warranted), clean telemetry tracking (tokens, latency, estimated cost, tool calls).

### Layer 2: Tools, Code Sandbox, Web Research & Multimodality (`backend/app/tools/` & `backend/app/services/`)
- **Real Web Research (`web_research.py`)**: Provider-independent search (`Tavily` / `Serper` / `Brave` adapters + live DuckDuckGo/Wikipedia public search + SSRF-safe readable page extraction with publication dates, deduplication, and explicit `verified_live` citations). Zero fabricated URLs.
- **Isolated Python Sandbox (`code_sandbox.py`)**: Executes Python in an isolated temporary directory subprocess with strict timeouts, restricted environment variables, AST pre-flight policy checks, automatic `matplotlib`/`pandas`/`numpy` artifact PNG/CSV extraction, and stdout/stderr/exit-code telemetry.
- **File Intelligence & Multimodal Ingestion (`file_intelligence.py`)**: Upload + parse `.pdf`, `.docx`, `.xlsx`, `.xls`, `.pptx`, `.csv`, `.txt`, `.md`, `.json`, source code, images (`png`/`jpg`/`webp`), and audio metadata/transcription adapter; chunking + TF-IDF/embedding hybrid retrieval scoped strictly by `user_id` & `project_id` with prompt-injection boundary tagging.
- **Image Generation (`image_service.py`)**: Clean provider adapter supporting OpenAI `images/generations` & Google Imagen/Gemini image endpoints, returning explicit unconfigured status when credentials are absent (never fake placeholder images).

### Layer 3: Memory, Context Engineering & Security (`backend/app/services/memory_service.py` & `context_engine.py`)
- **Persistent User & Project Memory**: User-reviewable, editable, deletable structured facts/preferences isolated per `user_id` and `project_id`, scored for relevance before injection.
- **Multi-Tenancy & Entitlement Enforcement**: Owner checks across all `/projects`, `/conversations`, `/artifacts`, `/files`, `/memory`, `/ai`, and `/export` routes; post-generation binary validation on exported `.docx`, `.pptx`, `.xlsx`, `.pdf`; rate limiting and telemetry recording.

### Layer 4: Modern Conversational & Workspace Frontend (`frontend/src/`)
- **Full Chat Experience**: Streaming Markdown + GFM tables + syntax-highlighted code blocks + math rendering, Stop/Regenerate/Edit/Branch/Retry/Copy, Conversation Search/Rename/Pin/Archive/Delete sidebar, Auto/Model selector showing real configured status, File & Image upload chips, Citation popover, inline Python execution output/plots, and expandable concise execution trace (never fake chain-of-thought).
- **Dynamic Spatial Canvas**: Actual board of the active workspace's real user artifacts, pinned documents, uploaded files, tasks, and notes—draggable/rearrangeable/editable/connectable cleanly.
