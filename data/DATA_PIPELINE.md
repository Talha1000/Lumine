# Phase 2 — Lumine Data Acquisition & Preparation Pipeline

## Architecture Stages

```text
[1. Source Discovery & Registry] -> Verify License in SOURCE_LICENSES.md
        │
        ▼
[2. Authorized Ingestion]        -> Respect robots.txt, rate limits, checksums -> datasets/raw/<source>/
        │
        ▼
[3. Parsing & Normalization]     -> HTML/PDF/Markdown/Code extraction, UTF-8 NFC, language detection
        │
        ▼
[4. Deterministic Quality Gate]  -> Length, repetition, SEO/boilerplate, encoding, malware/secret scan
        │
        ▼
[5. Dedup & PII Redaction]       -> SHA-256 exact + MinHash LSH near-dedup + PII masking
        │
        ▼
[6. Contamination Filter]        -> 13-gram check against protected evaluation index
        │
        ▼
[7. Immutable Versioning]        -> Tokenize / pack JSONL + Parquet -> datasets/processed/<dataset>-vX.Y.Z-<sha8>/
```

## Storage & Versioning Rules
- Every emitted snapshot generates a `manifest.json` containing: `dataset_id`, `version`, `source_ids`, `license_summary`, `record_count`, `token_count`, `filter_stats`, `contamination_check_passed`, and `sha256_checksum`.
- **Training vs Validation vs Test**: Mandatory deterministic document/source-level split BEFORE chunking so pages from the same book/repo never span train and validation.
- All `datasets/raw/` and `datasets/processed/` binary/JSONL shards are excluded from Git via `.gitignore` and designed for object storage (`S3` / `R2`).
