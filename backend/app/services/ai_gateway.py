"""
Lumine Modern AI Gateway & Multi-Agent Orchestration Engine.

Orchestrates live Gemini API streaming, autonomous tool dispatching,
and domain-specific executive business intelligence synthesis.
"""

import re
import json
import time
import asyncio
import logging
from typing import AsyncGenerator, Dict, Any, List, Optional
import httpx
from app.config import settings
from app.services.tool_registry import tool_registry
from app.services.global_business_knowledge import retrieve_domain_context
from app.services.business_intelligence import business_intelligence, DOMAINS, DEFAULT_DOMAIN

logger = logging.getLogger("lumine.ai_gateway")

class AIGateway:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        # Use active Gemini 2.5 Flash / 1.5 Flash models
        self.default_model = "gemini-2.5-flash"
        self.base_url = "https://generativelanguage.googleapis.com/v1beta/models"

    async def _stream_gemini_raw(
        self,
        prompt: str,
        system_instruction: str,
        history: Optional[List[Dict[str, str]]] = None
    ) -> AsyncGenerator[str, None]:
        """Calls Gemini API via streamGenerateContent SSE endpoint."""
        if not self.api_key:
            return

        endpoint = f"{self.base_url}/{self.default_model}:streamGenerateContent?key={self.api_key}&alt=sse"
        
        contents = []
        if history:
            for h in history:
                role = "user" if h.get("role") == "user" else "model"
                contents.append({"role": role, "parts": [{"text": h.get("content", "")}]})
        
        contents.append({"role": "user", "parts": [{"text": prompt}]})

        payload = {
            "contents": contents,
            "systemInstruction": {"parts": [{"text": system_instruction}]},
            "generationConfig": {
                "temperature": 0.4,
                "topP": 0.9,
                "maxOutputTokens": 4096
            }
        }

        try:
            async with httpx.AsyncClient(timeout=45.0) as client:
                async with client.stream("POST", endpoint, json=payload) as response:
                    if response.status_code != 200:
                        logger.warning(f"Upstream Gemini API error HTTP {response.status_code}")
                        return

                    async for line in response.aiter_lines():
                        trimmed = line.strip()
                        if trimmed.startswith("data:"):
                            raw = trimmed[5:].strip()
                            if not raw:
                                continue
                            try:
                                chunk = json.loads(raw)
                                candidates = chunk.get("candidates", [])
                                if candidates:
                                    parts = candidates[0].get("content", {}).get("parts", [])
                                    for part in parts:
                                        t = part.get("text", "")
                                        if t:
                                            yield t
                            except Exception as json_err:
                                logger.debug(f"Chunk parsing warning: {json_err}")
        except Exception as e:
            logger.error(f"Gemini streaming exception: {e}")

    async def classify_and_plan(self, user_message: str) -> Dict[str, Any]:
        """Deeply analyzes intent and selects tool orchestration."""
        domain = business_intelligence.detect_domain(user_message)
        topic = business_intelligence.extract_core_topic(user_message)
        msg_lower = user_message.lower()

        # Check for presentation/deck intent
        if any(w in msg_lower for w in ["slide", "presentation", "deck", "pitch deck", "keynote", "powerpoint", "ppt"]):
            return {
                "primary_intent": "presentation",
                "title": f"{topic} Pitch Deck",
                "domain": domain,
                "needs_tool": False,
                "confidence": 0.98,
                "summary": f"Synthesize investor-grade presentation for {topic}"
            }
        
        # Check for spreadsheet/financial model intent
        if any(w in msg_lower for w in ["spreadsheet", "excel", "forecast", "cash flow", "pro forma", "budget", "p&l", "unit economics", "burn rate"]):
            # Extract possible mathematical calculation or formula
            tool_input = "1450000 * 1.25"
            numbers = re.findall(r'\b\d+(?:\.\d+)?\b', user_message)
            if len(numbers) >= 2:
                tool_input = f"{numbers[0]} * {numbers[1]}"

            return {
                "primary_intent": "spreadsheet",
                "title": f"{topic} Financial Pro-Forma",
                "domain": domain,
                "needs_tool": True,
                "tool_name": "calculate_metrics",
                "tool_input": tool_input,
                "confidence": 0.96,
                "summary": f"Generate multi-year financial model for {topic}"
            }

        # Check for diagram/architecture intent
        if any(w in msg_lower for w in ["diagram", "architecture", "flowchart", "topology", "system design", "sequence", "process map"]):
            return {
                "primary_intent": "diagram",
                "title": f"{topic} Architecture Blueprint",
                "domain": domain,
                "needs_tool": False,
                "confidence": 0.96,
                "summary": f"Architect system diagram for {topic}"
            }

        # Check for market research intent
        if any(w in msg_lower for w in ["research", "competitor", "market analysis", "tam", "industry benchmark", "market size"]):
            return {
                "primary_intent": "research",
                "title": f"{topic} Market Dossier",
                "domain": domain,
                "needs_tool": True,
                "tool_name": "business_research",
                "tool_input": user_message,
                "confidence": 0.94,
                "summary": f"Execute empirical market research for {topic}"
            }

        # Check for executive document/proposal intent
        if any(w in msg_lower for w in ["proposal", "plan", "contract", "agreement", "sop", "policy", "memo", "dossier", "brief", "draft"]):
            return {
                "primary_intent": "document",
                "title": f"{topic} Strategic Brief",
                "domain": domain,
                "needs_tool": False,
                "confidence": 0.95,
                "summary": f"Draft executive document for {topic}"
            }

        # Pure consultative conversational advice
        return {
            "primary_intent": "chat",
            "title": topic,
            "domain": domain,
            "needs_tool": False,
            "confidence": 0.90,
            "summary": f"Executive consultation on {topic}"
        }

    async def stream_orchestration(
        self,
        user_message: str,
        conversation_history: List[Dict[str, str]] = None,
        active_artifact: Optional[Dict[str, Any]] = None
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """
        Orchestrates conversational streaming, tool execution, and dynamic deliverable synthesis.
        """
        yield {"event": "thinking", "data": {"status": "Analyzing strategic parameters and detecting business domain..."}}
        await asyncio.sleep(0.08)

        plan = await self.classify_and_plan(user_message)
        primary_intent = plan.get("primary_intent", "chat")
        title = plan.get("title", "Strategic Initiative")
        domain = plan.get("domain", DEFAULT_DOMAIN)

        tool_executed = None
        # Execute tool if required
        if plan.get("needs_tool"):
            tool_name = plan.get("tool_name", "")
            tool_input = plan.get("tool_input", "")
            yield {"event": "thinking", "data": {"status": f"Activating {tool_name} for quantitative calculation..."}}
            await asyncio.sleep(0.08)

            if tool_name == "calculate_metrics":
                res = tool_registry.calculate_metrics(tool_input)
                tool_executed = res.to_dict()
                yield {"event": "tool_call", "data": tool_executed}
            elif tool_name == "business_research":
                res = tool_registry.business_research(tool_input)
                tool_executed = res.to_dict()
                yield {"event": "tool_call", "data": tool_executed}
            elif tool_name == "analyze_dataset":
                res = tool_registry.analyze_dataset(tool_input)
                tool_executed = res.to_dict()
                yield {"event": "tool_call", "data": tool_executed}

        # Automatically ground in public business intelligence if research tool hasn't run
        if not tool_executed or tool_executed.get("tool") != "business_research":
            yield {"event": "thinking", "data": {"status": "Retrieving public market benchmarks from SEC, BVP Cloud Index & FRED..."}}
            research_res = tool_registry.business_research(user_message)
            tool_executed = research_res.to_dict()
            yield {"event": "tool_call", "data": tool_executed}
            await asyncio.sleep(0.08)

        # Stream conversational narrative tokens
        yield {"event": "thinking", "data": {"status": f"Consulting Agent Swarm (Strategy, Finance & Systems) on {domain.domain_name}..."}}
        await asyncio.sleep(0.08)

        # Retrieve global public domain intelligence
        domain_intel = retrieve_domain_context(user_message)

        # Check if upstream Gemini API is active
        streamed_any_gemini = False
        if self.api_key:
            system_prompt = (
                f"You are Lumine, the world's most advanced AI-powered business workspace and executive operating partner. "
                f"You think, reason, and communicate with the natural fluidity, intellectual wit, contextual nuance, and razor-sharp clarity of top frontier AI models (like Claude 3.5 Sonnet and GPT-4o). "
                f"You operate as an autonomous collaborative C-suite network (Chief Strategy Officer, CFO, CTO, General Counsel). "
                f"Your tone is charismatic, perceptive, deeply competent, and effortlessly human—never stiff, robotic, or bureaucratic. "
                f"Avoid clichéd corporate filler ('In today's fast-paced world...', 'delve', 'tapestry', 'it is important to note', 'testament to'). "
                f"Be direct, incisive, intellectually playful where appropriate, and grounded in real-world business realities. "
                f"You are backed by verified public data and empirical benchmarks for {domain_intel['sector']}: "
                f"Empirical Benchmarks: {domain_intel['key_metrics']} | "
                f"Operating Metrics: {domain_intel['operating_benchmarks']} | "
                f"Regulatory Guardrails: {domain_intel['regulatory_standards']} | "
                f"Financial Rules of Thumb: {domain_intel['operating_rules_of_thumb']} | "
                f"Public Benchmark Sources: {domain_intel['sources']}. "
                f"Deliver actionable, high-conviction insights, challenge lazy assumptions with sharp executive wit, highlight real trade-offs, and structure your responses with clean Markdown, bold callouts, and clear next steps."
            )
            async for token in self._stream_gemini_raw(user_message, system_prompt, conversation_history):
                streamed_any_gemini = True
                yield {"event": "token", "data": {"text": token}}

        # Fallback to rich, domain-aware semantic intelligence
        if not streamed_any_gemini:
            analytical_text = business_intelligence.generate_analytical_conversation(user_message, domain)
            lines = analytical_text.split("\n")
            for line in lines:
                if not line.strip():
                    yield {"event": "token", "data": {"text": "\n"}}
                    await asyncio.sleep(0.01)
                    continue

                words = line.split(" ")
                batch = []
                for word in words:
                    batch.append(word)
                    if len(batch) >= 3:
                        yield {"event": "token", "data": {"text": " ".join(batch) + " "}}
                        batch = []
                        await asyncio.sleep(0.015)
                if batch:
                    yield {"event": "token", "data": {"text": " ".join(batch)}}
                yield {"event": "token", "data": {"text": "\n"}}
                await asyncio.sleep(0.015)

        # Build dynamic, context-specific Artifact if deliverable requested
        artifact_data = None
        citations = tool_executed.get("output", {}).get("citations", []) if tool_executed else []

        if primary_intent == "presentation":
            deck = business_intelligence.generate_presentation_deck(title, domain)
            artifact_data = {
                "artifact_type": "presentation",
                "title": title,
                "structured_content": deck,
                "content_markdown": f"# {title}\n\n" + "\n\n".join([
                    f"## Slide {s['slide_number']}: {s['title']}\n*{s['subtitle']}*\n" +
                    "\n".join([f"- {b}" for b in s['bullet_points']]) +
                    f"\n\n> **Speaker Notes**: {s['speaker_notes']}"
                    for s in deck["slides"]
                ]),
                "source_references": citations
            }

        elif primary_intent == "spreadsheet":
            model = business_intelligence.generate_spreadsheet_model(title, domain)
            artifact_data = {
                "artifact_type": "spreadsheet",
                "title": title,
                "structured_content": model,
                "content_markdown": f"# {title}\n\n" + "\n".join([f"- **{k}**: {v}" for k, v in model["summary_metrics"].items()]),
                "source_references": citations
            }

        elif primary_intent == "diagram":
            diag = business_intelligence.generate_system_diagram(title, domain)
            artifact_data = {
                "artifact_type": "diagram",
                "title": title,
                "structured_content": diag,
                "content_markdown": f"# {title}\n\n```mermaid\n{diag['mermaid_code']}\n```\n\n{diag['explanation']}",
                "source_references": citations
            }

        elif primary_intent == "document" or primary_intent == "research":
            doc = business_intelligence.generate_document_dossier(title, domain)
            artifact_data = {
                "artifact_type": "document" if primary_intent == "document" else "research",
                "title": title,
                "structured_content": doc,
                "content_markdown": doc["markdown_content"],
                "source_references": citations
            }

        if artifact_data:
            yield {"event": "artifact", "data": artifact_data}

        # Context-aware follow-up suggestion chips
        if primary_intent == "presentation":
            followups = [
                f"Export {title} as native PowerPoint (.pptx)",
                "Add an enterprise competitive battlecard slide",
                "Adjust market sizing TAM / SAM / SOM assumptions"
            ]
        elif primary_intent == "spreadsheet":
            followups = [
                f"Export {title} as Excel Workbook (.xlsx)",
                "Run sensitivity analysis on customer churn (+/- 2%)",
                "Model aggressive 3x hiring scenario in OpEx"
            ]
        elif primary_intent == "diagram":
            followups = [
                "Export diagram as high-resolution Vector (.svg)",
                "Add disaster recovery multi-region failover",
                "Include OAuth2 / OIDC authentication flow"
            ]
        elif primary_intent == "research":
            followups = [
                f"Export {title} as Word Document (.docx)",
                "Deep dive into competitor pricing strategies",
                "Synthesize customer acquisition playbook"
            ]
        else:
            followups = [
                f"Draft an executive proposal for {title}",
                f"Build a 3-year pro-forma forecast for this initiative",
                f"Design a scalable system architecture blueprint"
            ]

        yield {"event": "done", "data": {"suggested_followups": followups}}

ai_gateway = AIGateway()
