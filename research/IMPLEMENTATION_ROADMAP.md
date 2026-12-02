# Project Lumine Intelligence — Staged Implementation Roadmap (Stages A–L)

This roadmap enforces scientific honesty, reproducible engineering, dataset governance, and budget gates before scaling compute.

---

## Stage Overview & Execution Gates

| Stage | Scope | Model Provenance Tier | Exit Gate Criteria | Current Status |
|---|---|---|---|---|
| **Stage A** | System audit, hardware check, fix missing-key UX, provider diagnostics | N/A (Control Plane) | Audit reports complete; clean unconfigured UX; provider health diagnostics live; `pytest` passing | **COMPLETE** (`e99372f` + `research/*`) |
| **Stage B** | Base model research, license/commercial audit & Model Registry | Tier 1 (External Base Selection) | Candidate matrix checked against official licenses (`Apache-2.0` preferred); `models/MODEL_REGISTRY.json` & provenance schema live | **IN PROGRESS (Architecture & Registry)** |
| **Stage C** | Data Engine: source registry, license verification, deterministic quality filters, PII scrubbing, dedup, contamination check, immutable versioning | Dataset Foundation | `data/*.md` governance policies signed off; reproducible ingestion/filtering CLI & unit tests pass on local sample corpus | **IN PROGRESS (Governance & Validator)** |
| **Stage D** | Training pipeline setup (SFT LoRA/QLoRA, DPO, tiny-scale smoke test, checkpointing, resume) | Tooling (No large run yet) | Dry-run & tiny-transformer sanity checks pass cleanly; cloud GPU budget (`~$20–$50`) approved before 3B–7B QLoRA | **READY FOR SCRIPTS / BUDGET GATE** |
| **Stage E** | Independent Lumine inference service adapter (`vLLM` / `llama.cpp` / `SGLang` wrapper, streaming, cancellation, queueing, attribution) | Inference Plane | Serves owned checkpoint or local open-weight model behind unified provider interface with strict attribution | **NEXT UP** |
| **Stage F** | First Lumine-customized checkpoint (3B–7B QLoRA SFT + DPO on approved cloud GPU) | **Tier 2 (Lumine-Customized)** | Beats base checkpoint on held-out Lumine eval + IFEval/GSM8K/HumanEval without safety/hallucination regressions | **BLOCKED ON CLOUD GPU BUDGET** |
| **Stage G** | General-purpose assistant integration & remove silent studio template fallbacks | Product Integration | Assistant routes cleanly to Lumine checkpoint; zero disguised demo templates; honest degradation | **PARTIAL** (Chat complete; Studios still fall back to `demo_engine.py`) |
| **Stage H** | Agentic reasoning, vector embeddings RAG (`pgvector`/hybrid), OCR, Playwright E2E tests | Intelligence & Memory | Dense semantic search + multi-turn Playwright E2E + code/research tool verification passing | **PARTIAL** |
| **Stage I** | Domain/code/multilingual continued pretraining experiments | **Tier 3 (Continued-Pretrained)** | Measurable perplexity & domain benchmark improvement vs Stage F checkpoint | **PLANNED (Needs 8x H100 budget)** |
| **Stage J** | Experimental small from-scratch Lumine model (custom BPE tokenizer, RoPE/GQA/SwiGLU transformer, Chinchilla-scaled pilot) | **Tier 4 (Trained from Scratch)** | Loss curve convergence, stable grad norms, held-out validation perplexity reported honestly | **PLANNED (Tokenizer/Tiny Config First)** |
| **Stage K** | Modular multimodal capabilities (OCR, open-weight VLM, Whisper STT, TTS/vision routing) | Mixed (Tracks Tier 1 vs 2 vs External) | Per-modality provenance tracked in `MODEL_REGISTRY.json`; zero ungrounded multimodal claims | **PLANNED** |
| **Stage L** | Controlled continuous learning dashboard, PostgreSQL/R2 production cutover, Stripe billing, load testing | **Tier 5 (Full Ecosystem)** | Human approval workflow + A/B eval comparison + rollback tested; production load/security audit passed | **PLANNED** |

---

## Immediate Actions Requiring User Decision Before Stage D/F Training
1. **Compute Budget Sign-Off**: Approve a modest Stage D/F cloud GPU budget (`~$20–$50` for L4/A100 QLoRA + DPO runs on Linux CUDA) OR confirm which GPU host (RunPod, Lambda, Modal, GCP, AWS) you want to target.
2. **Production Persistence & Optional Cloud Fallback Key**: Configure PostgreSQL `DATABASE_URL` and optional fallback API keys (`GEMINI_API_KEY`, etc.) in Vercel Project Settings if you want live cloud responses on `https://lumine-nine-bay.vercel.app/` prior to hosting a dedicated Lumine GPU inference server.
