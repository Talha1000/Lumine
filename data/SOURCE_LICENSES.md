# Dataset Source License Verification Ledger

Every candidate dataset source must pass individual license, robots/terms, and derivative-rights review before any download script executes.

| Source ID | Repository / Origin | Expected License / Terms | Permitted Use for Lumine Models? | Mandatory Conditions & Restrictions | Verification Status |
|---|---|---|---|---|---|
| `wikimedia-wikipedia` | Wikimedia Dumps (`dumps.wikimedia.org`) | **CC BY-SA 4.0** & GFDL | Conditional Yes (General Knowledge) | Must preserve attribution/provenance; verify share-alike implications with legal review before redistributing raw derived text bundles. | Pending Legal Sign-Off |
| `project-gutenberg` | Public-domain books (`gutenberg.org`) | **Public Domain** (US; verify jurisdiction per work) | Yes (Prose / Language) | Strip Gutenberg headers/footers & non-PD jurisdictions; respect automated crawl rate limits/mirrors. | Pending Crawl Rate Plan |
| `arxiv-oa` | arXiv Bulk / Open-Access subset | **CC BY 4.0 / CC BY-SA / CC0** *(per-paper — NOT uniform!)* | Per-paper metadata filter ONLY | Many arXiv papers carry arXiv perpetual non-exclusive license rather than CC-BY; ingest ONLY papers tagged with explicit `CC-BY` / `CC0` / permissive licenses. | Pending Filter Implementation |
| `permissive-code-gh` | Hugging Face permissive code subsets (MIT / Apache-2.0 / BSD-3) | **MIT / Apache-2.0 / BSD** | Yes (Code & Tools) | Exclude GPL/AGPL/unknown-license files and filter secrets/PII; honor copyright/notice preservation. | Pending Scanner Setup |
| `hf-open-instruct` | Selected Hugging Face SFT datasets (e.g. `OpenAssistant/oasst1`, verified `Apache-2.0`/`MIT` splits) | **Apache-2.0 / MIT** | Yes (ONLY non-OpenAI-distilled subsets!) | Must reject datasets containing GPT-4/Claude synthetic outputs whose terms forbid competing model training. | Pending Audit per Subset |
| `gov-open-data` | `data.gov`, Census, SEC EDGAR public filings | **Public Domain / US Govt Work** | Yes (Business, Finance, Economics) | Respect SEC EDGAR `User-Agent` & 10 req/s rate limits; redact any residual SSNs/sensitive filings. | Pending Connector |
| `common-crawl` | `commoncrawl.org` | Raw web text (**No uniform license**) | **Restricted — Requires strict domain allowlist + opt-out/`robots.txt` + legal review** | Never train on blind Common Crawl; exclude paywalled, copyrighted news/books, and opt-out domains. | Blocked Pending Legal & Filter Stack |
| `third-party-llm-apis` | Outputs from Gemini / OpenAI / Anthropic / xAI APIs | Commercial Provider ToS | **PROHIBITED for training competing models** | Explicitly forbidden unless written authorization exists. | Blocked (Policy Enforced) |
