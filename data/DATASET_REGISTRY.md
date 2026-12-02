# Lumine Dataset Registry

> **Status**: Registry initialized for Phase 2 (`0` production training shards downloaded locally yet due to `12.42 GB` disk ceiling and Phase 0 compute gate). Every dataset below requires license verification + preprocessing before entering a training run.

| Dataset ID | Version | Category Split | Intended Stage | Source ID (see `SOURCE_LICENSES.md`) | Contamination Checked | Status |
|---|---|---|---|---|---|---|
| `lumine-edu-pretrain` | `v0.1.0-planned` | General Knowledge, STEM, Encyclopedia | Stage I / J Pretraining | `wikimedia-wikipedia`, `arxiv-oa`, `project-gutenberg` | Pending | Planned (needs cloud storage) |
| `lumine-code-permissive` | `v0.1.0-planned` | Programming, Software Engineering | Stage D / F / I | `the-stack-v2-permissive` (MIT/Apache-2.0/BSD subset) | Pending (`HumanEval`, `MBPP`, `SWE-bench` excluded) | Planned |
| `lumine-math-reasoning` | `v0.1.0-planned` | Mathematics, Logical Reasoning | Stage D / F | Permissive open math corpora (GSM8K/MATH train splits *strictly separated from test splits*) | Mandatory split isolation | Planned |
| `lumine-tool-instruct` | `v0.1.0-planned` | Instruction Following, Tool Use, Structured JSON | Stage D / F SFT | Human-authored & Apache-2.0 / MIT tool-use & open instruction datasets (`OpenAssistant` / `Tulu-3` permissive subset after license audit) | Pending | Planned |
| `lumine-eval-holdout` | `v0.1.0-seed` | Evaluation Only (**NEVER FOR TRAINING**) | Phase 9 Eval Lab | Internal non-contaminated realistic assistant & workspace tasks (`backend/evals/` + future holdout suites) | Protected | Active Seed (`9` deterministic/smoke cases) |
