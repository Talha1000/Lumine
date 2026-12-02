"""
Lumine Phase 2 Data Quality, Deduplication, PII Redaction & Contamination Guard.

Runs deterministic validation and immutable dataset manifest creation on local or
cloud JSONL records without relying solely on LLM filtering.
"""

import argparse
import hashlib
import json
import re
import unicodedata
import zlib
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Set, Tuple

_PII_PATTERNS: List[Tuple[str, re.Pattern]] = [
    ("EMAIL", re.compile(r"\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b")),
    ("API_KEY", re.compile(r"\b(?:sk-[A-Za-z0-9\-_]{16,}|AIza[A-Za-z0-9\-_]{20,}|xai-[A-Za-z0-9\-_]{16,}|tvly-[A-Za-z0-9\-_]{16,})\b")),
    ("SSN", re.compile(r"\b\d{3}-\d{2}-\d{4}\b")),
]


def normalize_text(text: str) -> str:
    cleaned = unicodedata.normalize("NFC", text or "")
    cleaned = cleaned.replace("\x00", "").strip()
    return re.sub(r"[ \t]+\n", "\n", cleaned)


def redact_pii(text: str) -> Tuple[str, int]:
    redactions = 0
    out = text
    for label, pattern in _PII_PATTERNS:
        out, n = pattern.subn(f"[REDACTED_{label}]", out)
        redactions += n
    return out, redactions


def quality_check(text: str, min_chars: int = 40, max_chars: int = 200_000) -> Optional[str]:
    if len(text) < min_chars:
        return "too_short"
    if len(text) > max_chars:
        return "too_long"

    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    if len(lines) >= 6:
        unique_ratio = len(set(lines)) / len(lines)
        if unique_ratio < 0.55:
            return "high_line_repetition"

    words = text.lower().split()
    if len(words) >= 30:
        alpha_ratio = sum(ch.isalpha() for ch in text) / max(1, len(text))
        if alpha_ratio < 0.30:
            return "low_alpha_density"
        compressed_ratio = len(zlib.compress(text.encode("utf-8"))) / max(1, len(text.encode("utf-8")))
        if compressed_ratio < 0.12:
            return "excessive_entropy_collapse"

    return None


def ngram_set(text: str, n: int = 13) -> Set[str]:
    tokens = re.findall(r"\w+", text.lower())
    if len(tokens) < n:
        return {" ".join(tokens)} if tokens else set()
    return {" ".join(tokens[i : i + n]) for i in range(len(tokens) - n + 1)}


def check_contamination(text: str, eval_ngrams: Set[str], n: int = 13) -> bool:
    if not eval_ngrams:
        return False
    return bool(ngram_set(text, n=n) & eval_ngrams)


def process_records(
    records: Iterable[Dict[str, Any]],
    allowed_licenses: Set[str],
    eval_holdout_texts: Optional[List[str]] = None,
) -> Tuple[List[Dict[str, Any]], Dict[str, Any]]:
    eval_ngrams: Set[str] = set()
    for et in eval_holdout_texts or []:
        eval_ngrams |= ngram_set(et, n=13)

    seen_hashes: Set[str] = set()
    accepted: List[Dict[str, Any]] = []
    stats = {
        "total_input": 0,
        "accepted": 0,
        "rejected_license": 0,
        "rejected_quality": 0,
        "rejected_duplicate": 0,
        "rejected_contaminated": 0,
        "pii_redactions": 0,
    }

    for rec in records:
        stats["total_input"] += 1
        lic = str(rec.get("license", "")).strip()
        if lic not in allowed_licenses:
            stats["rejected_license"] += 1
            continue

        norm = normalize_text(str(rec.get("text", "")))
        reason = quality_check(norm)
        if reason is not None:
            stats["rejected_quality"] += 1
            continue

        if check_contamination(norm, eval_ngrams, n=13):
            stats["rejected_contaminated"] += 1
            continue

        doc_hash = hashlib.sha256(norm.encode("utf-8")).hexdigest()
        if doc_hash in seen_hashes:
            stats["rejected_duplicate"] += 1
            continue
        seen_hashes.add(doc_hash)

        redacted, n_pii = redact_pii(norm)
        stats["pii_redactions"] += n_pii
        accepted.append(
            {
                "id": rec.get("id") or doc_hash[:16],
                "source_id": rec.get("source_id", "unknown"),
                "license": lic,
                "category": rec.get("category", "general"),
                "sha256": doc_hash,
                "text": redacted,
            }
        )
        stats["accepted"] += 1

    return accepted, stats


def build_manifest(
    dataset_id: str,
    version: str,
    output_jsonl: Path,
    stats: Dict[str, Any],
) -> Dict[str, Any]:
    digest = hashlib.sha256(output_jsonl.read_bytes()).hexdigest()
    return {
        "dataset_id": dataset_id,
        "version": f"{version}-{digest[:8]}",
        "artifact": str(output_jsonl.name),
        "sha256": digest,
        "stats": stats,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Lumine Phase 2 Dataset Validator & Manifest Builder")
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--dataset-id", required=True)
    parser.add_argument("--version", default="v0.1.0")
    args = parser.parse_args()

    allowed = {"Apache-2.0", "MIT", "BSD-3-Clause", "CC-BY-4.0", "Public-Domain"}
    raw_records = [json.loads(line) for line in args.input.read_text(encoding="utf-8").splitlines() if line.strip()]
    clean_records, stats = process_records(raw_records, allowed_licenses=allowed)

    args.output_dir.mkdir(parents=True, exist_ok=True)
    out_file = args.output_dir / f"{args.dataset_id}.jsonl"
    out_file.write_text("\n".join(json.dumps(r, ensure_ascii=False) for r in clean_records) + ("\n" if clean_records else ""), encoding="utf-8")

    manifest = build_manifest(args.dataset_id, args.version, out_file, stats)
    (args.output_dir / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
