# Phase 9 — Lumine Evaluation Laboratory

- Current automated eval harness: [`backend/evals/run_evals.py`](../backend/evals/run_evals.py) (`9/9` passed against local `qwen2.5:3b` on `2026-12-02`).
- Upcoming Phase 9 expansion:
  - Standardized open benchmarks (verified contamination-free): `MMLU-Pro`, `GPQA`, `GSM8K`, `MATH`, `HumanEval`, `MBPP`, `IFEval`.
  - Held-out realistic `lumine-eval-holdout` suite (never included in training corpora) comparing base checkpoint vs Stage F/I/J candidates on helpfulness, calibration, tool accuracy, safety, and prompt-injection resistance.
