# Phase 10 — Infrastructure Requirements, Hardware Audit & Compute Budget Feasibility

## 1. Current Local Hardware Inventory (Measured `2026-12-02`)

| Resource | Measured Value | Feasibility for AI Workloads |
|---|---|---|
| **CPU** | Intel Core i5-8250U @ 1.60 GHz (4C / 8T) | Sufficient for API orchestration, AST tools, data preprocessing scripts, unit tests |
| **RAM** | `11.91 GB` total (`~2.62 GB` available while servers + OS run) | Tight; supports quantized 3B CPU inference (`qwen2.5:3b`) but will OOM on PyTorch training >0.5B |
| **GPU / VRAM** | Intel UHD Graphics 620 (~1 GB shared); **No NVIDIA CUDA GPU** | **Cannot run CUDA training, FlashAttention, vLLM, bitsandbytes 4-bit QLoRA, or fast inference** |
| **Disk (`C:`)** | `12.42 GB` free (`106.22 GB` used) | Insufficient for raw Hugging Face caches, multi-GB datasets, and training checkpoints (>50–200 GB needed) |
| **OS / Runtime** | Windows 11 Home / Python `3.12.10` | DeepSpeed/vLLM primarily target Linux + CUDA; local Linux container/cloud GPU required for Stage D+ |

**Measured Local CPU Inference (`qwen2.5:3b` via Ollama)**:
- Warm greeting (`373` prompt tokens, `10` output tokens): `~4.1s–44s` depending on cache state.
- Analytical explanation (`383` prompt, `345` output): `~78.7s`.
- Multi-round tool call (`1673` prompt tokens): `~135.4s`.

---

## 2. Compute Tier Requirements by Development Stage

| Workstream / Stage | Minimum Hardware | Recommended Storage | Target Engine / Framework | Estimated Time / Run |
|---|---|---|---|---|
| **0. Dev, Data Scripts & Tiny (<10M) From-Scratch Toy Test** | Current laptop (CPU, 12 GB RAM) or free CI runner | `15 GB` free | Python, `pytest`, minimal PyTorch CPU (`tiny` config only) | Minutes |
| **1. Data Pipeline (Deduplication, Filtering, Tokenizing 1B–5B tokens)** | 8–16 vCPU Linux VM, 32–64 GB RAM | `100–250 GB` NVMe + S3/R2 bucket | Polars/PyArrow, `datatrove` or custom MinHash LSH | 1–6 hours |
| **2. QLoRA SFT + DPO (3B–8B base model)** | **1x NVIDIA L4 (24 GB)** or **RTX 4090 (24 GB)** or **1x A100 (40/80 GB)** | `100 GB` fast NVMe | Linux + CUDA 12.x, PyTorch, `transformers`, `peft`, `trl`, `bitsandbytes` | 1–4 hours / experiment |
| **3. Full Fine-Tuning / Reasoning SFT (7B–14B)** | **1x–4x NVIDIA A100 (80 GB)** or **H100 (80 GB)** | `250 GB` NVMe | DeepSpeed ZeRO-2/3 or PyTorch FSDP (`bf16`) | 4–18 hours |
| **4. Continued Pretraining (5B–20B tokens on 3B–8B model)** | **4x–8x NVIDIA H100 (80 GB)** (single node) | `500 GB+` NVMe + object store | FSDP / Megatron-LM / Torchtitan | 1–4 days |
| **5. Original From-Scratch Pretraining (150M–1.5B Chinchilla-optimal ~30B tokens)** | **4x–8x H100 (80 GB)** | `1 TB` NVMe | Torchtitan / Megatron / FSDP (`bf16` + FlashAttention-2) | 2–10 days |
| **6. Production Inference Server (Lumine 3B–8B checkpoint)** | **1x L4 (24 GB)** or **A10G (24 GB)** for 7B FP8/INT4; **1x A100 (80 GB)** for higher concurrency | `50 GB` NVMe | `vLLM` / `SGLang` (OpenAI-compatible REST/SSE behind TLS + Bearer auth) | Always-on or autoscale |

---

## 3. Cloud GPU Cost Estimates & Budget Guardrails (Reference Planning Estimates)

> **Transparency Note**: Exact spot/on-demand rates vary by cloud vendor (RunPod, Lambda Labs, Vast.ai, AWS EC2, GCP Vertex/GCE, Modal) and region. The figures below are **planning estimates (`USD`)**, not live quotes—check live provider pricing before provisioning.

| Workload Tier | Typical Cloud Hardware | Est. Hourly Rate Range | Est. Cost per Milestone |
|---|---|---|---|
| **Stage D/F Pilot (3B–7B QLoRA SFT + DPO + Eval)** | 1x L4 / RTX 4090 (24 GB) or 1x A100 (80 GB) | `~$0.45 – $1.90 / hr` | **`~$5 – $35`** total for pilot + ablations |
| **Stage E Dedicated Inference Dev/Staging** | 1x L4 (24 GB) or serverless GPU | `~$0.50 – $0.85 / hr` | **`~$15 – $80 / mo`** (with scale-to-zero / idle shutdown) |
| **Stage I Continued Pretraining (7B, ~10B tokens)** | 8x H100 (80 GB) node | `~$16 – $28 / hr` | **`~$600 – $2,000`** per run |
| **Stage J Original From-Scratch Model (~500M–1B, ~20B tokens)** | 8x H100 (80 GB) node | `~$16 – $28 / hr` | **`~$1,200 – $4,000`** per full pretrain |
| **Object Storage & Backups (Datasets + Checkpoints)** | Cloudflare R2 / AWS S3 (200 GB–1 TB) | `~$3 – $23 / mo` | Low fixed overhead |

---

## 4. Mandatory Compute & Budget Approval Gate

1. **Zero Unauthorized GPU Spend**: No cloud GPU instance or training job may be provisioned without an explicit written compute budget approval from the project owner.
2. **Gate Before Stage D Fine-Tuning**:
   - Approved hardware budget (`~$20–$50` initial L4/A100 QLoRA pilot or free-tier Kaggle/Colab T4 if testing <3B scripts).
   - Verified licensed SFT + preference dataset (`datasets/` provenance passed, zero contamination).
   - Passing small-scale CPU/dry-run pipeline validation test (`training/`).
3. **Production Hosting Split**:
   - **Vercel (`lumine-nine-bay.vercel.app`)** remains ideal for the Next.js UI and lightweight FastAPI control plane (or FastAPI stays on Railway/Fly/Cloud Run with managed PostgreSQL), while **GPU model inference (`vLLM`)** must run on a dedicated GPU host exposed via authenticated HTTPS rather than inside Vercel serverless functions.
