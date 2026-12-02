# Phase 1 — Lumine Model Architecture Evaluation & Candidate Matrix

## 1. Core Architectural Building Blocks Evaluated

| Component | Recommended Standard for Lumine | Engineering Rationale |
|---|---|---|
| **Architecture Family** | Dense Decoder-Only Transformer (Stages B–F), MoE (`Qwen3-30B-A3B` style) for later scale | Dense 3B–8B checkpoints train reliably on 1–4 GPUs with QLoRA/FSDP; MoE cuts inference FLOPs at larger total capacity. |
| **Attention** | **Grouped-Query Attention (GQA)** + FlashAttention-2 | Reduces KV-cache memory by 4x–8x vs Multi-Head Attention while preserving multi-turn/long-context recall. |
| **Positional Encoding** | **RoPE (Rotary Position Embeddings)** + NTK/YaRN frequency scaling | Supports native 32K–128K context windows cleanly without retraining from scratch for moderate extensions. |
| **Normalization & MLP** | **Pre-RMSNorm** + **SwiGLU** gated MLP | Standard numerical stability across FP16/BF16 mixed-precision training and smooth convergence. |
| **Tokenizer** | Byte-level BPE (~128K–152K vocab for multilingual + code + math digits) | Minimizes token inflation across English, code syntax, JSON tool calls, and non-Latin languages. |
| **Memory-Efficient Training** | 4-bit NF4 **QLoRA** (pilot), **LoRA** BF16, Gradient Checkpointing, **FSDP / DeepSpeed ZeRO-2/3** | Fits 4B–8B fine-tuning onto single 24 GB–80 GB GPUs before scaling to multi-GPU FSDP. |

---

## 2. Candidate Open-Weight Foundation Models (License & Hardware Verified)

> **Compliance Rule**: Only models with verified permissive commercial licenses (`Apache-2.0` or `MIT`) are approved as Lumine customizable Stage B/F base checkpoints without restrictive derivative clauses. Note the distinction found in `Qwen2.5`: `Qwen2.5-1.5B` and `Qwen2.5-7B` are **Apache 2.0**, whereas **`Qwen2.5-3B` uses the Qwen Research License** (and is therefore restricted to local evaluation only, NOT commercial Stage F customization).

| Candidate | Architecture & Params | Context | Verified License | Commercial / Derivative Rules | Fine-Tuning Hardware (QLoRA 4-bit) | Inference (INT4 / BF16) | Lumine Recommendation |
|---|---|---|---|---|---|---|---|
| **Qwen3-4B / Qwen3-8B** | Dense Decoder, GQA, dual thinking/non-thinking (`4B` / `8B`) | `32K` (4B) / `128K` (8B) | **Apache 2.0** | Fully permissive commercial + custom naming + tool/reasoning SFT | 1x 24 GB GPU (L4/4090) | 4–8 GB VRAM (INT4) / 10–18 GB (BF16) | **PRIMARY BASE CANDIDATE (Stage B/F)** |
| **Qwen2.5-7B-Instruct** | Dense Decoder, GQA, SwiGLU (`7.6B`) | `128K` | **Apache 2.0** | Fully permissive commercial use & fine-tuning | 1x 24 GB GPU (L4/4090) | ~6 GB (Q4) / 16 GB (BF16) | **STRONG PROVEN BASE (Stage B/F)** |
| **Qwen2.5-3B** *(Local Dev Eval)* | Dense Decoder (`3.1B`) | `32K` | **Qwen Research License** | Non-commercial / custom research terms apply to 3B & 72B | 1x 16–24 GB GPU | `1.9 GB` Q4 (CPU Ollama tested) | **Local Dev Inference Only (Never ship commercial checkpoint from 3B)** |
| **DeepSeek-R1-Distill-Qwen-7B** | Dense Qwen2.5-7B base distilled from R1 | `128K` | **MIT / Apache 2.0 base** | Fully permissive commercial + reasoning distillations | 1x 24 GB GPU | ~6 GB (Q4) / 16 GB (BF16) | **Reasoning / Math Specialist Candidate** |
| **Llama 3.2 (3B) / 3.3 (70B)** | Dense Decoder, GQA, 128K Tiktoken BPE | `128K` | **Meta Llama Community License** | Must start public names with `"Llama"`, `"Built with Llama"` notice, <700M MAU cap, cannot train non-Llama LLMs using Llama outputs | 1x 24 GB (3B) / 4x 80 GB (70B) | ~3 GB (3B Q4) | Secondary reference only (naming/derivative constraints restrict Lumine brand ownership) |
| **Gemma 3 (4B / 12B / 27B)** | Decoder + SigLIP Vision Encoder (`4B+` multimodal) | `128K` | **Google Gemma Terms of Use** | Viral AUP/derivative restrictions & remote restriction clauses | 1x 24–48 GB GPU | ~4–18 GB | Multimodal research benchmark candidate only |
| **Mistral / Ministral** | Dense GQA / Sliding-Window | `32K–128K` | Mixed (`Apache 2.0` on 7B-v0.3/Nemo vs custom enterprise on newer) | Must verify per-repo `LICENSE` | 1x 24–48 GB GPU | ~6–16 GB | Evaluate `Mistral-Nemo-12B` (`Apache 2.0`) if 12B tier needed |

---

## 3. Lumine Model Ownership Architecture Strategy

1. **Tier 1 (External / Local Pretrained Baseline)**: Unmodified open-weight models (`qwen2.5:3b` locally via Ollama for CPU smoke testing; external providers via encrypted BYOK).
2. **Tier 2 (Lumine Customized Checkpoints — Immediate Research Target)**: `Qwen3-4B` or `Qwen2.5-7B-Instruct` (Apache-2.0) customized with Lumine-curated SFT + DPO datasets on approved cloud CUDA GPUs (`lumine-4b-sft-v1`, `lumine-7b-dpo-v1`).
3. **Tier 3 (Continued Pretraining)**: Domain-adaptive & code/finance/reasoning continued pretraining on permissive open corpora (`5B–20B` tokens) using FSDP/DeepSpeed.
4. **Tier 4 (Experimental From-Scratch Lumine Architecture)**: Custom byte-level BPE tokenizer (`64K–128K`) + RoPE + GQA + Pre-RMSNorm + SwiGLU tiny/small research models (`50M` -> `300M` -> `1B`) validated first on synthetic/clean subsets before large compute commits.
5. **Tier 5 (Modular Multimodal)**: Vision-language (`OCR` / document vision) and speech adapters explicitly tagged with separate provenance per modality.
