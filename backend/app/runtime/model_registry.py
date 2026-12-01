"""
Model Capability Registry & Provider Availability Inspector.

Maintains accurate metadata across supported AI model families without hardcoding
provider calls or falsely reporting unconfigured providers as live.
"""

from dataclasses import dataclass, asdict
from typing import Dict, List, Literal, Optional
from app.config import settings
from app.runtime.credentials import get_effective_credentials

ProviderName = Literal["google", "openai", "anthropic", "xai", "compatible"]
ModelTier = Literal["fast", "balanced", "reasoning", "coding", "long_context"]


@dataclass(frozen=True)
class ModelCapability:
    id: str
    display_name: str
    provider: ProviderName
    tier: ModelTier
    context_window: int
    max_output_tokens: int
    supports_streaming: bool = True
    supports_tools: bool = True
    supports_structured_output: bool = True
    supports_vision: bool = False
    supports_audio_input: bool = False
    supports_audio_output: bool = False
    supports_video_input: bool = False
    supports_reasoning_budget: bool = False
    min_plan_tier: str = "free"  # free | plus | pro | premium
    input_cost_per_1m: float = 0.0
    output_cost_per_1m: float = 0.0
    notes: str = ""

    def to_dict(self, is_configured: bool = False) -> Dict:
        data = asdict(self)
        data["is_configured"] = is_configured
        return data


BUILTIN_MODELS: List[ModelCapability] = [
    ModelCapability(
        id="gemini-2.5-flash",
        display_name="Gemini 2.5 Flash",
        provider="google",
        tier="fast",
        context_window=1_000_000,
        max_output_tokens=8192,
        supports_vision=True,
        supports_audio_input=True,
        supports_video_input=True,
        supports_reasoning_budget=True,
        min_plan_tier="free",
        input_cost_per_1m=0.15,
        output_cost_per_1m=0.60,
        notes="High-speed multimodal workhorse with tool use and adaptive thinking.",
    ),
    ModelCapability(
        id="gemini-2.5-pro",
        display_name="Gemini 2.5 Pro",
        provider="google",
        tier="reasoning",
        context_window=1_000_000,
        max_output_tokens=8192,
        supports_vision=True,
        supports_audio_input=True,
        supports_video_input=True,
        supports_reasoning_budget=True,
        min_plan_tier="plus",
        input_cost_per_1m=1.25,
        output_cost_per_1m=10.00,
        notes="Deep reasoning, coding, and long-document synthesis across 1M tokens.",
    ),
    ModelCapability(
        id="gpt-4o-mini",
        display_name="GPT-4o Mini",
        provider="openai",
        tier="fast",
        context_window=128_000,
        max_output_tokens=16384,
        supports_vision=True,
        min_plan_tier="free",
        input_cost_per_1m=0.15,
        output_cost_per_1m=0.60,
        notes="Fast low-latency general assistant with vision and tool calling.",
    ),
    ModelCapability(
        id="gpt-4o",
        display_name="GPT-4o",
        provider="openai",
        tier="balanced",
        context_window=128_000,
        max_output_tokens=16384,
        supports_vision=True,
        min_plan_tier="plus",
        input_cost_per_1m=2.50,
        output_cost_per_1m=10.00,
        notes="Balanced general reasoning, vision, coding, and deliverable synthesis.",
    ),
    ModelCapability(
        id="o3-mini",
        display_name="OpenAI o3-mini",
        provider="openai",
        tier="reasoning",
        context_window=200_000,
        max_output_tokens=32768,
        supports_vision=False,
        supports_reasoning_budget=True,
        min_plan_tier="pro",
        input_cost_per_1m=1.10,
        output_cost_per_1m=4.40,
        notes="STEM, mathematics, algorithms, and deep multi-step reasoning.",
    ),
    ModelCapability(
        id="claude-3-5-haiku-latest",
        display_name="Claude 3.5 Haiku",
        provider="anthropic",
        tier="fast",
        context_window=200_000,
        max_output_tokens=8192,
        supports_vision=True,
        min_plan_tier="free",
        input_cost_per_1m=0.80,
        output_cost_per_1m=4.00,
        notes="Concise high-speed conversational and coding assistant.",
    ),
    ModelCapability(
        id="claude-3-7-sonnet-latest",
        display_name="Claude 3.7 Sonnet",
        provider="anthropic",
        tier="coding",
        context_window=200_000,
        max_output_tokens=16384,
        supports_vision=True,
        supports_reasoning_budget=True,
        min_plan_tier="plus",
        input_cost_per_1m=3.00,
        output_cost_per_1m=15.00,
        notes="Frontier software engineering, writing clarity, and extended thinking.",
    ),
    ModelCapability(
        id="grok-3-mini",
        display_name="Grok 3 Mini",
        provider="xai",
        tier="fast",
        context_window=131_072,
        max_output_tokens=8192,
        supports_reasoning_budget=True,
        min_plan_tier="free",
        input_cost_per_1m=0.30,
        output_cost_per_1m=0.50,
        notes="Economical fast reasoning model via xAI API.",
    ),
    ModelCapability(
        id="grok-3",
        display_name="Grok 3",
        provider="xai",
        tier="reasoning",
        context_window=131_072,
        max_output_tokens=16384,
        supports_reasoning_budget=True,
        min_plan_tier="plus",
        input_cost_per_1m=3.00,
        output_cost_per_1m=15.00,
        notes="High-capability general reasoning and analysis via xAI API.",
    ),
]


class ModelRegistry:
    def is_provider_configured(self, provider: ProviderName) -> bool:
        creds = get_effective_credentials()
        if provider == "google":
            return bool(creds.gemini_api_key.strip())
        if provider == "openai":
            return bool(creds.openai_api_key.strip())
        if provider == "anthropic":
            return bool(creds.anthropic_api_key.strip())
        if provider == "xai":
            return bool(creds.xai_api_key.strip())
        if provider == "compatible":
            return bool(creds.compatible_base_url.strip())
        return False

    def get_provider_status(self) -> Dict[str, Dict]:
        creds = get_effective_credentials()
        compat_url = creds.compatible_base_url.strip()
        compat_model = creds.compatible_model.strip() or "llama3.2"
        return {
            "google": {
                "configured": self.is_provider_configured("google"),
                "env_var": "GEMINI_API_KEY",
            },
            "openai": {
                "configured": self.is_provider_configured("openai"),
                "env_var": "OPENAI_API_KEY",
            },
            "anthropic": {
                "configured": self.is_provider_configured("anthropic"),
                "env_var": "ANTHROPIC_API_KEY",
            },
            "xai": {
                "configured": self.is_provider_configured("xai"),
                "env_var": "XAI_API_KEY",
            },
            "compatible": {
                "configured": self.is_provider_configured("compatible"),
                "env_var": "COMPATIBLE_BASE_URL",
                "base_url": compat_url or None,
                "model": compat_model if compat_url else None,
            },
        }

    def list_models(self) -> List[ModelCapability]:
        creds = get_effective_credentials()
        overrides = {
            "gemini-2.5-flash": settings.GEMINI_MODEL.strip(),
            "gemini-2.5-pro": settings.GEMINI_REASONING_MODEL.strip(),
            "gpt-4o-mini": settings.OPENAI_MODEL.strip(),
            "gpt-4o": settings.OPENAI_REASONING_MODEL.strip(),
            "claude-3-5-haiku-latest": settings.ANTHROPIC_MODEL.strip(),
            "claude-3-7-sonnet-latest": settings.ANTHROPIC_REASONING_MODEL.strip(),
            "grok-3-mini": settings.XAI_MODEL.strip(),
            "grok-3": settings.XAI_REASONING_MODEL.strip(),
        }
        models: List[ModelCapability] = []
        seen_ids = set()
        for m in BUILTIN_MODELS:
            target_id = overrides.get(m.id) or m.id
            if target_id != m.id:
                cap = ModelCapability(
                    id=target_id,
                    display_name=f"{target_id} (Configured)",
                    provider=m.provider,
                    tier=m.tier,
                    context_window=m.context_window,
                    max_output_tokens=m.max_output_tokens,
                    supports_streaming=m.supports_streaming,
                    supports_tools=m.supports_tools,
                    supports_structured_output=m.supports_structured_output,
                    supports_vision=m.supports_vision,
                    supports_audio_input=m.supports_audio_input,
                    supports_audio_output=m.supports_audio_output,
                    supports_video_input=m.supports_video_input,
                    supports_reasoning_budget=m.supports_reasoning_budget,
                    min_plan_tier=m.min_plan_tier,
                    input_cost_per_1m=m.input_cost_per_1m,
                    output_cost_per_1m=m.output_cost_per_1m,
                    notes=m.notes,
                )
            else:
                cap = m
            if cap.id not in seen_ids:
                models.append(cap)
                seen_ids.add(cap.id)

        if creds.compatible_base_url.strip():
            compat_model = creds.compatible_model.strip() or settings.COMPATIBLE_MODEL.strip() or "llama3.2"
            if compat_model not in seen_ids:
                models.append(
                    ModelCapability(
                        id=compat_model,
                        display_name=f"{compat_model} (OpenAI-Compatible)",
                        provider="compatible",
                        tier="balanced",
                        context_window=128_000,
                        max_output_tokens=8192,
                        supports_vision=False,
                        min_plan_tier="free",
                        notes="Self-hosted or custom OpenAI-compatible inference endpoint.",
                    )
                )
        return models

    def get_model(self, model_id: str) -> Optional[ModelCapability]:
        for m in self.list_models():
            if m.id == model_id:
                return m
        return None

    def list_configured_models(self) -> List[ModelCapability]:
        return [m for m in self.list_models() if self.is_provider_configured(m.provider)]

    def any_provider_configured(self) -> bool:
        return len(self.list_configured_models()) > 0

    def is_compatible(
        self,
        model: ModelCapability,
        needs_vision: bool = False,
        needs_audio: bool = False,
        needs_tools: bool = False,
        context_tokens: int = 0,
    ) -> bool:
        if needs_vision and not model.supports_vision:
            return False
        if needs_audio and not model.supports_audio_input:
            return False
        if needs_tools and not model.supports_tools:
            return False
        if context_tokens and model.context_window < context_tokens:
            return False
        return True


model_registry = ModelRegistry()
