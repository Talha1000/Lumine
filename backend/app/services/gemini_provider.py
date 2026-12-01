import json
import logging
from typing import Optional, Dict, Any

from app.runtime.model_registry import model_registry
from app.runtime.router import model_router
from app.runtime.providers import provider_manager
from app.services import demo_engine
from app.services.business_intelligence import business_intelligence
from app.schemas.ai import (
    AIClassifyResponse,
    AIDocumentResponse,
    DocumentSection,
    AIPresentationResponse,
    SlideContent,
    AISpreadsheetResponse,
    SpreadsheetSheet,
    AIDiagramResponse,
    AnalyzeSpreadsheetResponse,
)

logger = logging.getLogger("lumine.ai")


def _extract_json_block(text: str) -> Dict[str, Any]:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if len(lines) >= 3:
            cleaned = "\n".join(lines[1:-1]).strip()
    return json.loads(cleaned)


class UnifiedStructuredProvider:
    """
    Studio structured-generation facade backed by the multi-provider runtime.
    Marks fallback template responses honestly with is_demo_output=True whenever
    no external LLM provider responded cleanly.
    """

    async def _call_structured(
        self, prompt: str, system_instruction: str
    ) -> Optional[Dict[str, Any]]:
        routing = model_router.select_model(prompt=prompt, mode="auto")
        if not routing.selected_model:
            return None

        candidates = [routing.selected_model] + routing.fallback_models
        for candidate in candidates:
            resp = await provider_manager.complete_chat(
                model=candidate,
                system_prompt=system_instruction + "\nRespond with valid JSON only.",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.2,
                json_mode=(candidate.provider in {"google", "openai", "xai", "compatible"}),
            )
            if resp.text and not resp.error:
                try:
                    return _extract_json_block(resp.text)
                except Exception as parse_err:
                    logger.warning(f"JSON parse warning from {candidate.id}: {parse_err}")
        return None

    async def classify_intent(self, prompt: str, target_language: str = "en") -> AIClassifyResponse:
        system_instruction = (
            "You are Lumine's task classifier. Return JSON with: "
            "detected_intent (str), recommended_tool (str), tool_category (str), "
            "suggested_title (str), confidence_score (float 0.0-1.0), reasoning (str), parameter_suggestions (dict)."
        )
        data = await self._call_structured(prompt, system_instruction)
        if data:
            try:
                return AIClassifyResponse(**data)
            except Exception as err:
                logger.warning(f"Classify validation error: {err}")

        return demo_engine.classify_intent_demo(prompt, target_language)

    async def generate_document(
        self, title: str, doc_type: str, prompt: str, target_language: str = "en"
    ) -> AIDocumentResponse:
        system_instruction = (
            f"You are Lumine Executive Document Architect. Write a thorough, realistic {doc_type} in language '{target_language}'. "
            "Do not invent statistics or external citations; clearly state assumptions. "
            "Return JSON matching: title (str), document_type (str), executive_summary (str), "
            "sections (list of {heading: str, content: str, key_points: list[str]}), "
            "assumptions_and_disclaimers (str), markdown_content (str)."
        )
        user_prompt = f"Title: {title}\nType: {doc_type}\nInstructions: {prompt}\nTarget Language: {target_language}"
        data = await self._call_structured(user_prompt, system_instruction)
        if data:
            try:
                data["is_demo_output"] = False
                return AIDocumentResponse(**data)
            except Exception as err:
                logger.warning(f"Document schema error: {err}")

        domain = business_intelligence.detect_domain(f"{title} {prompt}")
        dossier = business_intelligence.generate_document_dossier(title, domain)
        return AIDocumentResponse(
            title=title,
            document_type=doc_type,
            executive_summary=dossier["executive_summary"],
            sections=[DocumentSection(**s) for s in dossier["sections"]],
            assumptions_and_disclaimers=dossier["assumptions_and_disclaimers"],
            markdown_content=dossier["markdown_content"],
            is_demo_output=True,
        )

    async def generate_presentation(
        self, topic: str, deck_type: str, slide_count: int = 6, target_language: str = "en"
    ) -> AIPresentationResponse:
        system_instruction = (
            f"You are Lumine Senior Presentation Architect. Create a {slide_count}-slide {deck_type} in language '{target_language}'. "
            "Return JSON matching: topic (str), deck_type (str), "
            "slides (list of {slide_number: int, title: str, subtitle: str, bullet_points: list[str], visual_suggestion: str, speaker_notes: str}), "
            "theme_accent (hex string)."
        )
        user_prompt = f"Topic: {topic}\nDeck Type: {deck_type}\nSlide Count: {slide_count}\nTarget Language: {target_language}"
        data = await self._call_structured(user_prompt, system_instruction)
        if data:
            try:
                data["is_demo_output"] = False
                return AIPresentationResponse(**data)
            except Exception as err:
                logger.warning(f"Presentation schema error: {err}")

        domain = business_intelligence.detect_domain(topic)
        deck = business_intelligence.generate_presentation_deck(topic, domain, slide_count)
        slides = [
            SlideContent(
                slide_number=s["slide_number"],
                title=s["title"],
                subtitle=s.get("subtitle", ""),
                bullet_points=s["bullet_points"],
                visual_suggestion=s.get("visual_idea", "Clean minimalist editorial layout"),
                speaker_notes=s.get("speaker_notes", ""),
            )
            for s in deck["slides"]
        ]
        return AIPresentationResponse(
            topic=topic,
            deck_type=deck_type,
            slides=slides,
            theme_accent=deck.get("theme_accent", "#121315"),
            is_demo_output=True,
        )

    async def generate_spreadsheet(
        self, title: str, scenario_type: str, prompt: str, target_language: str = "en"
    ) -> AISpreadsheetResponse:
        system_instruction = (
            f"You are Lumine Financial Modeler. Build a multi-sheet numerical model for '{scenario_type}' in language '{target_language}'. "
            "Ensure numbers reconcile mathematically across rows. Return JSON matching: title (str), scenario_type (str), "
            "sheets (list of {sheet_name: str, headers: list[str], rows: list[list], summary_metrics: dict}), "
            "analysis_narrative (str), assumptions (list[str])."
        )
        user_prompt = f"Title: {title}\nScenario: {scenario_type}\nPrompt: {prompt}\nTarget Language: {target_language}"
        data = await self._call_structured(user_prompt, system_instruction)
        if data:
            try:
                data["is_demo_output"] = False
                return AISpreadsheetResponse(**data)
            except Exception as err:
                logger.warning(f"Spreadsheet schema error: {err}")

        domain = business_intelligence.detect_domain(f"{title} {prompt}")
        model = business_intelligence.generate_spreadsheet_model(title, domain)
        return AISpreadsheetResponse(
            title=title,
            scenario_type=scenario_type,
            sheets=[
                SpreadsheetSheet(
                    sheet_name=s["name"],
                    headers=s["columns"],
                    rows=s["rows"],
                    summary_metrics=s["summary_metrics"],
                )
                for s in model["sheets"]
            ],
            analysis_narrative=f"Template pro-forma scenario structure for {title} ({domain.domain_name}). Configure an AI provider key for custom prompt-specific synthesis.",
            assumptions=[
                f"Template baseline derived from {domain.domain_name} assumptions",
                "Illustrative demonstration figures — replace drivers in Spreadsheet Studio",
            ],
            is_demo_output=True,
        )

    async def generate_diagram(
        self, title: str, diagram_type: str, prompt: str, target_language: str = "en"
    ) -> AIDiagramResponse:
        system_instruction = (
            "You are Lumine Systems Architect. Create valid Mermaid diagram syntax for the request. "
            "Return JSON matching: title (str), diagram_type (str), mermaid_code (str), explanation (str)."
        )
        user_prompt = f"Title: {title}\nType: {diagram_type}\nPrompt: {prompt}\nTarget Language: {target_language}"
        data = await self._call_structured(user_prompt, system_instruction)
        if data:
            try:
                data["is_demo_output"] = False
                return AIDiagramResponse(**data)
            except Exception as err:
                logger.warning(f"Diagram schema error: {err}")

        domain = business_intelligence.detect_domain(f"{title} {prompt}")
        diag = business_intelligence.generate_system_diagram(title, domain)
        return AIDiagramResponse(
            title=title,
            diagram_type=diagram_type,
            mermaid_code=diag["mermaid_code"],
            explanation=diag["explanation"],
            is_demo_output=True,
        )

    async def analyze_spreadsheet(
        self, csv_text: Optional[str] = None, question: str = "", target_language: str = "en"
    ) -> AnalyzeSpreadsheetResponse:
        from app.services.data_analysis import data_engine
        return data_engine.analyze_csv(csv_text=csv_text, question=question, target_language=target_language)


ai_provider = UnifiedStructuredProvider()
