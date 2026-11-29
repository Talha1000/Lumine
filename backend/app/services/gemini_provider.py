import json
import logging
import httpx
from typing import Optional, Dict, Any
from app.config import settings
from app.services import demo_engine
from app.schemas.ai import (
    AIClassifyResponse,
    AIDocumentResponse,
    AIPresentationResponse,
    AISpreadsheetResponse,
    AIDiagramResponse,
    AnalyzeSpreadsheetResponse
)

logger = logging.getLogger("lumine.ai")

class GeminiProvider:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.base_url = "https://generativelanguage.googleapis.com/v1beta/models"

    async def _call_gemini(self, model: str, prompt: str, system_instruction: Optional[str] = None) -> Optional[str]:
        if not self.api_key:
            return None
        
        endpoint = f"{self.base_url}/{model}:generateContent?key={self.api_key}"
        
        payload: Dict[str, Any] = {
            "contents": [
                {
                    "parts": [{"text": prompt}]
                }
            ],
            "generationConfig": {
                "temperature": 0.2,
                "topP": 0.8,
                "maxOutputTokens": 4096,
                "responseMimeType": "application/json"
            }
        }
        
        if system_instruction:
            payload["systemInstruction"] = {
                "parts": [{"text": system_instruction}]
            }

        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                res = await client.post(endpoint, json=payload)
                if res.status_code == 200:
                    data = res.json()
                    candidates = data.get("candidates", [])
                    if candidates:
                        text = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                        return text
                else:
                    logger.warning(f"Gemini API returned status {res.status_code}: {res.text}")
        except Exception as e:
            logger.error(f"Error querying Gemini API: {e}. Falling back to high-fidelity demo engine.")
        
        return None

    async def classify_intent(self, prompt: str, target_language: str = "en") -> AIClassifyResponse:
        system_instruction = (
            "You are Lumine's AI Task Classifier. Analyze the user's business request and return a JSON object with: "
            "detected_intent (str), recommended_tool (str), tool_category (str), suggested_title (str), "
            "confidence_score (float 0.0-1.0), reasoning (str), and parameter_suggestions (dict)."
        )
        response_text = await self._call_gemini(settings.AI_DEFAULT_MODEL, prompt, system_instruction)
        if response_text:
            try:
                data = json.loads(response_text)
                return AIClassifyResponse(**data)
            except Exception as e:
                logger.warning(f"Failed to parse Gemini classify output: {e}")
        
        return demo_engine.classify_intent_demo(prompt, target_language)

    async def generate_document(self, title: str, doc_type: str, prompt: str, target_language: str = "en") -> AIDocumentResponse:
        system_instruction = (
            f"You are Lumine Executive Document Architect. Generate a comprehensive {doc_type} in language: {target_language}. "
            "Return JSON matching: title (str), document_type (str), executive_summary (str), "
            "sections (list of {heading: str, content: str, key_points: list[str]}), "
            "assumptions_and_disclaimers (str), markdown_content (str)."
        )
        user_prompt = f"Title: {title}\nType: {doc_type}\nInstructions: {prompt}\nTarget Language: {target_language}"
        response_text = await self._call_gemini(settings.AI_DEFAULT_MODEL, user_prompt, system_instruction)
        if response_text:
            try:
                data = json.loads(response_text)
                data["is_demo_output"] = False
                return AIDocumentResponse(**data)
            except Exception as e:
                logger.warning(f"Failed to parse Gemini document output: {e}")

        return demo_engine.generate_document_demo(title, doc_type, prompt, target_language)

    async def generate_presentation(self, topic: str, deck_type: str, slide_count: int = 6, target_language: str = "en") -> AIPresentationResponse:
        system_instruction = (
            f"You are Lumine Senior Presentation Designer. Create a high-stakes {deck_type} in language: {target_language}. "
            "Return JSON matching: topic (str), deck_type (str), slides (list of {slide_number: int, title: str, subtitle: str, bullet_points: list[str], visual_suggestion: str, speaker_notes: str}), theme_accent (hex color)."
        )
        user_prompt = f"Topic: {topic}\nDeck Type: {deck_type}\nSlide Count: {slide_count}\nTarget Language: {target_language}"
        response_text = await self._call_gemini(settings.AI_DEFAULT_MODEL, user_prompt, system_instruction)
        if response_text:
            try:
                data = json.loads(response_text)
                data["is_demo_output"] = False
                return AIPresentationResponse(**data)
            except Exception as e:
                logger.warning(f"Failed to parse Gemini presentation output: {e}")

        return demo_engine.generate_presentation_demo(topic, deck_type, slide_count, target_language)

    async def generate_spreadsheet(self, title: str, scenario_type: str, prompt: str, target_language: str = "en") -> AISpreadsheetResponse:
        system_instruction = (
            f"You are Lumine Principal Financial Modeler. Build a structured multi-sheet model for '{scenario_type}' in language: {target_language}. "
            "Return JSON matching: title (str), scenario_type (str), sheets (list of {sheet_name: str, headers: list[str], rows: list of list of cells, summary_metrics: dict}), "
            "analysis_narrative (str), assumptions (list[str])."
        )
        user_prompt = f"Title: {title}\nScenario: {scenario_type}\nPrompt: {prompt}\nTarget Language: {target_language}"
        response_text = await self._call_gemini(settings.AI_DEFAULT_MODEL, user_prompt, system_instruction)
        if response_text:
            try:
                data = json.loads(response_text)
                data["is_demo_output"] = False
                return AISpreadsheetResponse(**data)
            except Exception as e:
                logger.warning(f"Failed to parse Gemini spreadsheet output: {e}")

        return demo_engine.generate_spreadsheet_demo(title, scenario_type, prompt, target_language)

    async def generate_diagram(self, title: str, diagram_type: str, prompt: str, target_language: str = "en") -> AIDiagramResponse:
        system_instruction = (
            "You are Lumine Visual Systems Architect. Create valid Mermaid diagram code for the requested diagram. "
            "Return JSON matching: title (str), diagram_type (str), mermaid_code (str), explanation (str)."
        )
        user_prompt = f"Title: {title}\nType: {diagram_type}\nPrompt: {prompt}\nTarget Language: {target_language}"
        response_text = await self._call_gemini(settings.AI_DEFAULT_MODEL, user_prompt, system_instruction)
        if response_text:
            try:
                data = json.loads(response_text)
                data["is_demo_output"] = False
                return AIDiagramResponse(**data)
            except Exception as e:
                logger.warning(f"Failed to parse Gemini diagram output: {e}")

        return demo_engine.generate_diagram_demo(title, diagram_type, prompt, target_language)

    async def analyze_spreadsheet(self, question: str = "", target_language: str = "en") -> AnalyzeSpreadsheetResponse:
        return demo_engine.analyze_spreadsheet_demo(question, target_language)

ai_provider = GeminiProvider()
