"""
Intelligent Task & Capability Router.

Routes requests across configured providers based on task complexity, modality
(vision, audio, long context), coding depth, research needs, and user plan.
"""

import re
from dataclasses import dataclass, asdict
from typing import Dict, List, Literal, Optional, Any
from app.config import settings
from app.runtime.model_registry import model_registry, ModelCapability

TaskCategory = Literal[
    "simple_chat",
    "complex_reasoning",
    "coding",
    "long_context",
    "vision",
    "audio",
    "research",
    "data_analysis",
    "deliverable",
]

PLAN_RANK = {"free": 0, "plus": 1, "pro": 2, "premium": 3}


@dataclass
class RoutingDecision:
    task_category: TaskCategory
    selected_model: Optional[ModelCapability]
    fallback_models: List[ModelCapability]
    mode: str  # "auto" | "manual" | "unconfigured"
    reason: str
    reasoning_effort: str  # "low" | "medium" | "high"
    downgraded: bool = False
    downgrade_notice: Optional[str] = None
    needs_tools: bool = False

    def to_dict(self) -> Dict[str, Any]:
        return {
            "task_category": self.task_category,
            "selected_model": self.selected_model.id if self.selected_model else None,
            "selected_display_name": self.selected_model.display_name if self.selected_model else "No AI Model Connected",
            "provider": self.selected_model.provider if self.selected_model else "unconfigured",
            "mode": self.mode,
            "reason": self.reason,
            "reasoning_effort": self.reasoning_effort,
            "downgraded": self.downgraded,
            "downgrade_notice": self.downgrade_notice,
            "needs_tools": self.needs_tools,
            "fallback_chain": [m.id for m in self.fallback_models],
        }


class ModelRouter:
    def classify_task(
        self,
        prompt: str,
        attachments: Optional[List[Dict[str, Any]]] = None,
        history_tokens: int = 0,
    ) -> TaskCategory:
        lower = prompt.lower()
        attachments = attachments or []

        # 1. Explicit multimodal inputs
        for att in attachments:
            mime = str(att.get("mime_type") or att.get("content_type") or "").lower()
            name = str(att.get("file_name") or "").lower()
            if mime.startswith("image/") or name.endswith((".png", ".jpg", ".jpeg", ".webp", ".gif")):
                return "vision"
            if mime.startswith("audio/") or name.endswith((".mp3", ".wav", ".m4a", ".ogg", ".webm")):
                return "audio"

        # 2. Long context files or deep conversation token count
        if history_tokens > 32_000 or any(
            str(att.get("file_name") or "").lower().endswith((".pdf", ".docx", ".doc"))
            for att in attachments
        ):
            return "long_context"

        # 3. Data analysis / CSV / spreadsheets
        if any(
            str(att.get("file_name") or "").lower().endswith((".csv", ".xlsx", ".xls"))
            for att in attachments
        ) or any(
            kw in lower
            for kw in ["analyze csv", "dataset", "anomalies", "correlation", "pandas", "regression", "plot chart"]
        ):
            return "data_analysis"

        # 4. Deliverables (slides, financial workbooks, formatted reports, diagrams)
        if any(
            kw in lower
            for kw in [
                "pitch deck",
                "slide deck",
                "presentation",
                "powerpoint",
                "pptx",
                "xlsx",
                "excel model",
                "financial model",
                "docx",
                "architecture diagram",
                "mermaid",
                "flowchart",
            ]
        ):
            return "deliverable"

        # 5. Explicit live web research queries (unless user pasted code blocks)
        if "```" not in prompt and any(
            kw in lower
            for kw in ["search the web", "look up", "latest ", "current ", "news ", "recent study", "verify online", "cite sources"]
        ):
            return "research"

        # 6. Coding & software engineering
        if (
            "```" in prompt
            or re.search(r"\b(def |class |function |import |const |select .* from |traceback|exception|debug|refactor)\b", lower)
            or any(kw in lower for kw in ["python", "typescript", "javascript", "sql", "react", "fastapi", "algorithm", "bug", "unit test"])
        ):
            return "coding"

        # 7. Other research markers (2025/2026)
        if any(kw in lower for kw in ["2025", "2026"]):
            return "research"

        # 7. Complex reasoning / math / multi-step strategy
        if (
            len(prompt.split()) > 45
            or any(
                kw in lower
                for kw in [
                    "compare",
                    "trade-off",
                    "tradeoff",
                    "analyze",
                    "evaluate",
                    "prove",
                    "calculate",
                    "step by step",
                    "contradiction",
                    "strategy",
                    "valuation",
                ]
            )
        ):
            return "complex_reasoning"

        return "simple_chat"

    def _plan_allows(self, user_plan: str, model: ModelCapability) -> bool:
        return PLAN_RANK.get(user_plan, 0) >= PLAN_RANK.get(model.min_plan_tier, 0)

    def select_model(
        self,
        prompt: str,
        mode: str = "auto",
        requested_model: Optional[str] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
        history_tokens: int = 0,
        user_plan: str = "free",
    ) -> RoutingDecision:
        category = self.classify_task(prompt, attachments=attachments, history_tokens=history_tokens)
        needs_vision = category == "vision"
        needs_audio = category == "audio"
        needs_tools = category in {"research", "data_analysis", "coding", "complex_reasoning", "deliverable"}
        reasoning_effort = "high" if category in {"complex_reasoning", "coding", "research"} else "medium" if category in {"deliverable", "data_analysis", "long_context"} else "low"

        configured = model_registry.list_configured_models()
        if not configured:
            return RoutingDecision(
                task_category=category,
                selected_model=None,
                fallback_models=[],
                mode="unconfigured",
                reason="No external AI provider credentials are configured.",
                reasoning_effort=reasoning_effort,
                needs_tools=needs_tools,
            )

        # Manual model selection path
        if requested_model and mode == "manual":
            candidate = model_registry.get_model(requested_model)
            if candidate and model_registry.is_provider_configured(candidate.provider):
                if not self._plan_allows(user_plan, candidate):
                    notice = f"{candidate.display_name} requires the {candidate.min_plan_tier.title()} plan; routed to highest permitted configured model."
                elif not model_registry.is_compatible(candidate, needs_vision=needs_vision, needs_audio=needs_audio, context_tokens=history_tokens):
                    notice = f"{candidate.display_name} lacks required modality/context capability for {category}; switched to compatible model."
                else:
                    fallbacks = [m for m in configured if m.id != candidate.id and model_registry.is_compatible(m, needs_vision=needs_vision, needs_audio=needs_audio)]
                    return RoutingDecision(
                        task_category=category,
                        selected_model=candidate,
                        fallback_models=fallbacks[:2],
                        mode="manual",
                        reason=f"User selected {candidate.display_name}.",
                        reasoning_effort=reasoning_effort,
                        needs_tools=needs_tools,
                    )
            else:
                notice = f"Requested model '{requested_model}' is unavailable or unconfigured; routed automatically."
        else:
            notice = None

        # Preferred capability ordering per task category (honoring env-configured model IDs)
        preference_order: Dict[TaskCategory, List[str]] = {
            "simple_chat": [settings.AI_DEFAULT_MODEL, settings.GEMINI_MODEL, settings.OPENAI_MODEL, settings.ANTHROPIC_MODEL, settings.XAI_MODEL],
            "complex_reasoning": [settings.GEMINI_REASONING_MODEL, settings.ANTHROPIC_REASONING_MODEL, "o3-mini", settings.XAI_REASONING_MODEL, settings.OPENAI_REASONING_MODEL],
            "coding": [settings.ANTHROPIC_REASONING_MODEL, "o3-mini", settings.GEMINI_REASONING_MODEL, settings.OPENAI_REASONING_MODEL, settings.GEMINI_MODEL],
            "long_context": [settings.GEMINI_REASONING_MODEL, settings.GEMINI_MODEL, settings.ANTHROPIC_REASONING_MODEL, settings.OPENAI_REASONING_MODEL],
            "vision": [settings.GEMINI_MODEL, settings.OPENAI_REASONING_MODEL, settings.ANTHROPIC_REASONING_MODEL, settings.GEMINI_REASONING_MODEL],
            "audio": [settings.GEMINI_MODEL, settings.GEMINI_REASONING_MODEL],
            "research": [settings.GEMINI_REASONING_MODEL, settings.OPENAI_REASONING_MODEL, settings.ANTHROPIC_REASONING_MODEL, settings.GEMINI_MODEL],
            "data_analysis": [settings.ANTHROPIC_REASONING_MODEL, settings.GEMINI_REASONING_MODEL, settings.OPENAI_REASONING_MODEL, settings.GEMINI_MODEL],
            "deliverable": [settings.ANTHROPIC_REASONING_MODEL, settings.GEMINI_REASONING_MODEL, settings.OPENAI_REASONING_MODEL, settings.GEMINI_MODEL],
        }

        compatible_configured = [
            m
            for m in configured
            if model_registry.is_compatible(
                m,
                needs_vision=needs_vision,
                needs_audio=needs_audio,
                context_tokens=history_tokens,
            )
            and self._plan_allows(user_plan, m)
        ]

        if not compatible_configured:
            # Relax plan rank only if free tier excluded everything configured, or report incompatibility clearly
            compatible_configured = [
                m
                for m in configured
                if model_registry.is_compatible(m, needs_vision=needs_vision, needs_audio=needs_audio)
            ]

        if not compatible_configured:
            # Strictly report incompatibility rather than silently faking audio/vision
            return RoutingDecision(
                task_category=category,
                selected_model=configured[0],
                fallback_models=configured[1:3],
                mode="auto",
                reason=f"No configured model supports full {category} modality directly; using best text fallback with limited modality notice.",
                reasoning_effort=reasoning_effort,
                downgraded=True,
                downgrade_notice=notice or f"None of the currently configured providers support native {category} input.",
                needs_tools=needs_tools,
            )

        ranked_ids = preference_order.get(category, [])
        compatible_by_id = {m.id: m for m in compatible_configured}
        ordered = []
        for mid in ranked_ids:
            if mid in compatible_by_id and compatible_by_id[mid] not in ordered:
                ordered.append(compatible_by_id[mid])
        for m in compatible_configured:
            if m not in ordered:
                ordered.append(m)

        # Ensure configured AI_FALLBACK_MODEL is placed right behind primary if distinct
        fb_id = settings.AI_FALLBACK_MODEL.strip()
        if fb_id in compatible_by_id and len(ordered) > 1 and compatible_by_id[fb_id] != ordered[0]:
            fb_cap = compatible_by_id[fb_id]
            ordered = [ordered[0], fb_cap] + [m for m in ordered[1:] if m != fb_cap]

        chosen = ordered[0]
        downgraded = bool(notice)
        if category in {"complex_reasoning", "coding"} and chosen.tier == "fast" and not downgraded:
            downgraded = True
            notice = notice or f"No reasoning/coding tier model configured; running on fast tier ({chosen.display_name})."

        return RoutingDecision(
            task_category=category,
            selected_model=chosen,
            fallback_models=ordered[1:3],
            mode="auto",
            reason=f"Selected {chosen.display_name} for {category} task ({chosen.tier} tier).",
            reasoning_effort=reasoning_effort,
            downgraded=downgraded,
            downgrade_notice=notice,
            needs_tools=needs_tools,
        )


model_router = ModelRouter()
