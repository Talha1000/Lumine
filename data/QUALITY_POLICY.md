# Phase 2 — Lumine Data Quality & Contamination Policy

## 1. Deterministic & Statistical Quality Filters (No LLM-Only Filtering)
All candidate training documents must pass multi-stage deterministic + statistical verification:
1. **Encoding & Integrity**: Valid UTF-8 normalization (NFC), strip null bytes and mojibake, reject binary payloads and broken HTML entities.
2. **Length & Information Density**: Minimum/maximum character & token bounds per category; reject boilerplate navigation/cookie-banner ratios (`>35%` boilerplate lines) and high-symbol/low-alpha SEO spam.
3. **Repetition & Degeneration**: Character n-gram repetition, duplicate line/paragraph ratio (`>30%` repeated n-grams rejected), and perplexity/zlib compression-ratio bounds to catch machine-generated gibberish.
4. **Code Quality Checks**: AST parse sanity on Python/JS subsets where applicable, reject minified single-line bundles (`avg_line_len > 250`), reject auto-generated lockfiles, and reject files containing leaked secrets/tokens.
5. **Multi-Stage Deduplication**:
   - Exact hash (`SHA-256` normalized text) deduplication.
   - Near-duplicate MinHash LSH (`Jaccard >= 0.80` on 5-gram/13-gram shingles).
6. **Safety & PII Hygiene**: Redact emails, phone numbers, SSN/tax IDs, private keys, bearer tokens; block CSAM, malware exploit payloads, and self-harm material.

## 2. Benchmark Contamination Prevention
- Maintain a protected hash index of all evaluation suites (`MMLU`, `GPQA`, `GSM8K` test, `MATH` test, `HumanEval`, `MBPP`, `IFEval`, and `lumine-eval-holdout`).
- Reject any training document sharing **13-gram exact overlap** or normalized question-answer similarity above threshold with held-out evaluation splits.
