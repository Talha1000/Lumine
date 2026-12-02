# Lumine Experiment Log

> **Rule**: Never invent or backdate training metrics. Record only verified executed experiments with exact hardware, dataset versions, durations, and held-out evaluations.

| Exp ID | Date | Ownership Tier | Base Model | Dataset Version | Hardware | Duration / Cost | Verified Result | Status |
|---|---|---|---|---|---|---|---|---|
| `EXP-000` | `2026-12-02` | Tier 1 (`third_party_pretrained`) | `Qwen/Qwen2.5-3B-Instruct` (Q4 via Ollama) | None (Pretrained Baseline) | Local CPU (`i5-8250U`, 11.91 GB RAM, no CUDA) | Local inference only (`$0` cloud spend) | `evals/run_evals.py`: `9/9` passed; live SSE & `calculate_math` tool verified (`4s` warm / `~33–148s` CPU latency) | **Verified Local Dev Baseline (Restricted License — Dev Only)** |
| `EXP-001` | `Planned` | Tier 2 (`lumine_customized`) | `Qwen/Qwen3-4B` (Apache-2.0) | `lumine-sft-core-v1` (Pending) | Cloud GPU (`1x L4 24GB` / `A100`) | Budget gate pending (`~$5–$35`) | Pending Stage D budget approval | **Blocked on Cloud GPU Budget** |
