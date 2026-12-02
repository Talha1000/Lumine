# Phase 5 — Independent Lumine Inference Engine

- Current unified serving adapters live inside [`backend/app/runtime/providers.py`](../backend/app/runtime/providers.py) (`ProviderManager`), currently serving local `qwen2.5:3b` via Ollama (`http://localhost:11434/v1`) and external API fallbacks with explicit `provider` / `model_id` disclosure in every response.
- Production Lumine checkpoint serving target (Stage E):
  - **Engine**: `vLLM` or `SGLang` on dedicated Linux CUDA GPU worker (`1x L4 24GB` or `1x A100 80GB`) behind TLS + Bearer token auth (`COMPATIBLE_BASE_URL` / dedicated `LumineInferenceAdapter`).
  - **Features**: continuous batching, PagedAttention KV caching, AWQ/FP8/INT4 quantization, concurrent user isolation, streaming SSE cancellation, and health probes fed directly into `/health/providers`.
