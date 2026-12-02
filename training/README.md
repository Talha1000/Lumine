# Phase 3 — Lumine Model Training Pipeline (Stage D Gate)

> **Execution Gate**: Training scripts/configs here target **Linux + NVIDIA CUDA GPUs** (minimum 24 GB VRAM for 3B–7B QLoRA SFT/DPO). Do **not** launch large runs on the current non-CUDA `i5-8250U` Windows laptop (`11.91 GB` RAM, `12.42 GB` free disk). Approve compute budget in `research/INFRASTRUCTURE_REQUIREMENTS.md` first.

## Directory Plan
- `configs/` — Reproducible YAML specifications for SFT (LoRA/QLoRA), DPO preference tuning, continued pretraining, and tiny from-scratch experiments.
- Planned dependencies on cloud GPU worker: `torch`, `transformers`, `datasets`, `accelerate`, `peft`, `trl`, `bitsandbytes`.
