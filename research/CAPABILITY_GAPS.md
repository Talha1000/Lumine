# Lumine Capability Gaps & Honest Gap Analysis

## 1. Model & Intelligence Ownership Gaps (Critical)
1. **No Lumine-Owned Checkpoints**: Lumine relies entirely on third-party pretrained weights (`qwen2.5:3b` locally via Ollama, or external commercial APIs). There is no SFT/QLoRA adapter, continued-pretraining checkpoint, DPO preference checkpoint, or experimental from-scratch model owned by Lumine.
2. **Model Provenance Registry Missing**: `backend/app/runtime/model_registry.py` only stores static capability metadata for runtime routing; it lacks `checkpoint_location`, `dataset_versions`, `training_config`, `license`, `eval_scores`, `lineage`, and release approval gates.
3. **No Dedicated Inference Engine for Owned Weights**: There is no `inference/` service wrapping `vLLM`, `SGLang`, or `llama.cpp` server lifecycle management (model loading/unloading, KV-cache sizing, batching/queueing, request isolation, and explicit origin attribution).

---

## 2. Data Governance & Training Pipeline Gaps (Critical)
4. **No Data Acquisition / Ingestion Engine**: Lumine has no `datasets/` source registry, license verification ledger, crawling/download policy enforcement (`robots.txt`, PII redaction, malware/encoding checks), quality scoring, MinHash/exact deduplication, or train/val/test contamination guard.
5. **No Reproducible Training Environment**: PyTorch, Transformers, Datasets, PEFT, Accelerate, TRL, and DeepSpeed/FSDP are **not installed** in `backend/venv` (and cannot run large jobs on the current non-CUDA laptop). There are zero YAML configs or scripts for LoRA/QLoRA SFT, continued pretraining, DPO/ORPO, or from-scratch tokenizer/model experiments.
6. **No Controlled Continuous Learning Loop**: `AuditLog`, `UserMemory`, and `TelemetryEvent` exist, but there is no feedback curation pipeline, PII scrubber, candidate evaluation gate, A/B checkpoint promotion dashboard, or rollback workflow (preserving customer chat privacy by default).

---

## 3. Product, Fallback, Retrieval & Evaluation Gaps
7. **Studio Template Fallbacks (`demo_engine.py`)**: The standalone studios (`/ai/generate/*`) still fall back to deterministic canned templates (`is_demo_output=True`) when JSON synthesis fails or no model is active, rather than requiring real synthesis or crisp unavailability notices.
8. **RAG Retrieval Uses Lexical Scoring Only**: `file_intelligence.py` tokenizes chunks in SQLite/memory without dense semantic vector embeddings (`AI_EMBEDDING_MODEL` is defined in `config.py` but unused). Multi-document cross-paper comparison and OCR on scanned PDFs/images are absent.
9. **Multimodal Dependencies**: Image generation (`image_service.py`), audio STT/TTS (`audio_service.py`), and image vision understanding rely exclusively on external OpenAI/Gemini endpoints; there is no open-weight vision-language (`VLM`) or local `whisper.cpp` integration.
10. **Evaluation Rigor**: `backend/evals/run_evals.py` only covers 9 lightweight smoke checks. There is no standardized evaluation laboratory tracking MMLU/GPQA/GSM8K/MATH/HumanEval/IFEval/ToolBench/hallucination/calibration/prompt-injection scores across base vs candidate checkpoints.
11. **Billing & Deployment Readiness**:
    - `routers/billing.py` `/checkout` is a mock flow (no Stripe webhook verification).
    - Vercel deployment lacks `DATABASE_URL` (uses ephemeral `/tmp/lumine.db`) and lacks any connected LLM key/remote inference URL.
    - No Playwright E2E regression tests live inside the repository itself (only manual browser verification runs exist so far).

---

## 4. Hardware Bottleneck on Current Machine
- **Intel i5-8250U (CPU only, 11.91 GB RAM, 12.42 GB free SSD)**:
  - Suitable for: Python backend, Next.js frontend, data governance scripts, small CPU tokenizers, tiny <10M-param architecture unit tests, and slow CPU quantized inference (`qwen2.5:3b`).
  - **Blocked on this hardware**: QLoRA fine-tuning of 3B–8B models, DPO, continued pretraining, 7B+ inference at production latency, or multimodal training (requires NVIDIA CUDA GPU compute + NVMe storage).
