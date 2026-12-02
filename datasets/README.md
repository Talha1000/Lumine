# Lumine Datasets Storage & Pipeline

- Governance policies, source license ledger, quality rules, and pipeline design live in [`data/`](../data/DATA_GOVERNANCE.md).
- `datasets/raw/` and `datasets/processed/` are strictly excluded from Git via [`.gitignore`](../.gitignore).
- Run `datasets/pipeline.py` to enforce license allowlists, deterministic quality checks, SHA-256 deduplication, 13-gram contamination screening, PII redaction, and immutable `manifest.json` generation.
