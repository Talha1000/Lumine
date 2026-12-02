import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT))

from datasets.pipeline import build_manifest, process_records


def test_phase1_model_registry_provenance_schema():
    reg_path = REPO_ROOT / "models" / "MODEL_REGISTRY.json"
    data = json.loads(reg_path.read_text(encoding="utf-8"))
    assert "models" in data and len(data["models"]) >= 3
    required_keys = {
        "model_id",
        "ownership_tier",
        "base_model",
        "architecture",
        "checkpoint_location",
        "tokenizer",
        "training_dataset_versions",
        "training_config",
        "evaluation_results",
        "license",
        "model_lineage",
        "deployment_status",
    }
    for entry in data["models"]:
        assert required_keys.issubset(entry.keys())


def test_phase2_data_pipeline_filters_pii_dedup_and_contamination(tmp_path):
    eval_holdout = [
        "Explain the difference between supervised and unsupervised machine learning in detail with examples."
    ]
    records = [
        {
            "id": "good_1",
            "source_id": "hf-open-instruct",
            "license": "Apache-2.0",
            "category": "programming",
            "text": "Writing modular Python functions improves testability. Contact team@example.com or use token sk-abcdefghij1234567890 for staging.",
        },
        {
            "id": "dup_1",
            "source_id": "hf-open-instruct",
            "license": "Apache-2.0",
            "category": "programming",
            "text": "Writing modular Python functions improves testability. Contact team@example.com or use token sk-abcdefghij1234567890 for staging.",
        },
        {
            "id": "bad_lic",
            "source_id": "third-party-llm-apis",
            "license": "Proprietary-ToS",
            "category": "general",
            "text": "Synthetic output from a closed commercial API that cannot be used to train competing models.",
        },
        {
            "id": "short_1",
            "source_id": "gutenberg",
            "license": "Public-Domain",
            "category": "general",
            "text": "Too short.",
        },
        {
            "id": "contaminated_1",
            "source_id": "hf-open-instruct",
            "license": "MIT",
            "category": "eval",
            "text": "Please answer carefully: Explain the difference between supervised and unsupervised machine learning in detail with examples.",
        },
    ]

    accepted, stats = process_records(
        records,
        allowed_licenses={"Apache-2.0", "MIT", "Public-Domain"},
        eval_holdout_texts=eval_holdout,
    )
    assert stats["total_input"] == 5
    assert stats["accepted"] == 1
    assert stats["rejected_duplicate"] == 1
    assert stats["rejected_license"] == 1
    assert stats["rejected_quality"] == 1
    assert stats["rejected_contaminated"] == 1
    assert stats["pii_redactions"] == 2
    assert "[REDACTED_EMAIL]" in accepted[0]["text"]
    assert "[REDACTED_API_KEY]" in accepted[0]["text"]
    assert "sk-abcdefghij1234567890" not in accepted[0]["text"]

    out_jsonl = tmp_path / "clean.jsonl"
    out_jsonl.write_text(json.dumps(accepted[0]) + "\n", encoding="utf-8")
    manifest = build_manifest("lumine-test-ds", "v0.1.0", out_jsonl, stats)
    assert manifest["dataset_id"] == "lumine-test-ds"
    assert len(manifest["sha256"]) == 64
