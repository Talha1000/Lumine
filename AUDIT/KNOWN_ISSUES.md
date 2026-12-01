# Lumine Known Issues, Security Risks & Gaps (Phase A)

## Critical Integrity & Honesty Issues
1. **Fabricated Research Citations (`backend/app/services/tool_registry.py`)**: `business_research()` returns constructed SEC/FRED/BVP URLs without making HTTP requests or extracting real page text. Even when `verified: False` is attached internally, the system prompt feeds them to Gemini as *"verified public data"*.
2. **Simulated Agent Swarm (`backend/app/services/ai_gateway.py`)**: Emits fake `"Consulting Agent Swarm..."` progress messages separated by `asyncio.sleep(0.08)` regardless of query, and substitutes template text when no API key is configured.
3. **False `is_demo_output=False` Flag (`backend/app/services/gemini_provider.py`)**: When Gemini fails or `GEMINI_API_KEY` is missing, fallback template generators (`business_intelligence.py`) return hardcoded documents/decks/sheets marked `is_demo_output=False`.
4. **Hardcoded UI Model Badge (`frontend/src/components/workspace/ConversationPane.tsx`)**: Footer statically prints `Gemini 2.5 Active` regardless of backend provider state.

## High-Severity Functional & Security Bugs
5. **Cross-Tenant Ownership Bypass in `/api/v1/export/*` & `/api/v1/ai/*`**: Both routers accept `project_id` from the request payload and write `AssetFile` / `Document` records without verifying `Workspace.owner_id == current_user.id`.
6. **Unauthenticated Export Download Endpoint (`/api/v1/export/download/{filename}`)**: Serves files from `EXPORT_DIR` with no user verification; `/ai/*` and `/export/*` also permit unauthenticated requests bypassing paid format gating.
7. **Unsafe `eval()` Math Calculator (`tool_registry.py`)**: Compiles sanitized strings via Python `eval`; vulnerable to resource-exhaustion expressions (e.g., `9**9**9`) without process isolation or timeout.
8. **Pre-Stream Credit Deduction (`routers/conversations.py`)**: Deducts credits before streaming begins; failed streams or immediate user stops still cost credits.
9. **Weak Default JWT Secret (`backend/app/config.py`)**: Falls back to a predictable literal string if `SECRET_KEY` is missing (warn/harden in non-dev environments).
10. **Guest Multi-Turn Context Loss**: Anonymous chat streams create no DB history (`conversation_history = []`), so follow-ups fail unless client sends prior messages in the request payload.

## Missing Core Capabilities
11. Multi-provider adapters (OpenAI, Anthropic, Google, xAI, Ollama/compatible) & smart router.
12. Genuine tool-calling agent loop (web search, page extraction, Python sandbox, calculator, file search, memory, deliverable synthesis).
13. Real file upload, parsing, chunking, hybrid retrieval, vision/image attachments, audio transcription/TTS adapters, image generation adapters.
14. Memory management (`UserMemory` CRUD + relevance retrieval) & context summarization.
15. Modern conversational UI (edit/regenerate/branch/copy/search/pin/archive/model selector/file attachments/syntax highlighting/math/citations).
16. Real artifact-backed Spatial Canvas replacing hardcoded SaaS ARR sliders in `SpatialCanvasView.tsx`.
17. Repeatable AI quality & safety evaluation harness (`backend/evals/`) and Playwright E2E suite.
