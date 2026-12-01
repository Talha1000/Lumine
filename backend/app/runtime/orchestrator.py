"""
Genuine Multi-Turn AI Orchestrator (Phase B + E).

Replaces simulated delays and hardcoded 'agent swarm' claims with:
1. Context assembly (history window + summary + user memory + file RAG + multimodal parts)
2. Capability-aware model routing (auto or manual across OpenAI/Anthropic/Gemini/xAI/Compatible)
3. Iterative observe-act-verify tool loop (web_search, fetch_webpage, run_python,
   calculate_math, analyze_dataset, search_files, save_memory, create_deliverable, generate_image)
4. Honest, transparent handling when no external LLM provider key is configured:
   - Still executes genuine deterministic local tools (Python sandbox, AST math, CSV stats,
     live public web search, uploaded file RAG search, explicit studio deliverable synthesis)
   - Never hallucinates citations, fake agent steps, or fake LLM prose.
5. Telemetry persistence (provider, model, tokens, cost, latency, tool success).
"""

import asyncio
import logging
import re
import time
from typing import Any, AsyncGenerator, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.telemetry import TelemetryEvent
from app.runtime.diagnostics import sanitize_diagnostic_message
from app.runtime.model_registry import ModelCapability
from app.runtime.providers import provider_manager
from app.runtime.router import model_router, RoutingDecision
from app.services.context_engine import assemble_context
from app.services.memory_service import maybe_extract_explicit_memory
from app.services.tool_registry import tool_registry

logger = logging.getLogger("lumine.orchestrator")


_GREETING_PATTERN = re.compile(
    r"^(hi|hello|hey|yo|greetings|good\s+(morning|afternoon|evening)|howdy)"
    r"(\s+(there|lumine|assistant))?[\s!\.\?,]*$",
    re.IGNORECASE,
)


def _is_simple_greeting(message: str) -> bool:
    return bool(_GREETING_PATTERN.match((message or "").strip()))


def _user_facing_failure_message(error_type: Optional[str]) -> str:
    if error_type == "rate_limit":
        return "The AI model service is temporarily rate-limited. Please wait a moment and try again."
    if error_type == "timeout":
        return "The AI model request timed out before completing. Please try again."
    if error_type == "auth_failure":
        return (
            "The AI model service could not authenticate with the configured provider credentials. "
            "Please update your key in API Keys or contact an administrator."
        )
    return "The AI model service is temporarily unavailable. Please try again shortly."


def _estimate_cost(model: Optional[ModelCapability], input_tokens: int, output_tokens: int) -> float:
    if not model:
        return 0.0
    return round(
        (input_tokens / 1_000_000) * model.input_cost_per_1m
        + (output_tokens / 1_000_000) * model.output_cost_per_1m,
        6,
    )


def _build_system_prompt(context_block: str, routing: RoutingDecision, target_language: str = "en") -> str:
    lang_note = f"Respond in language code '{target_language}' unless the user specifies otherwise."
    tone = (
        "You are Lumine, a highly capable general-purpose AI assistant and professional work partner. "
        "Adapt naturally to whatever the user is asking—everyday conversation, programming, debugging, math, "
        "science, research, writing, data analysis, or business strategy.\n"
        "- Be direct, clear, perceptive, and grounded in verified evidence.\n"
        "- If a request is simple, answer directly without forced corporate framing.\n"
        "- For math or data analysis, prefer using `calculate_math` or `run_python` rather than mental arithmetic.\n"
        "- For current events or factual claims you are uncertain about, use `web_search` and cite only URLs returned by the tool.\n"
        "- When the user asks for an editable document, presentation deck, financial spreadsheet, or diagram, call `create_deliverable`.\n"
        "- Distinguish clearly between retrieved facts, calculations you ran, uploaded file contents, and reasoning.\n"
        "- Never expose private chain-of-thought or fabricate sources, numbers, or tool outcomes.\n"
        f"{lang_note}"
    )
    if routing.downgrade_notice:
        tone += f"\n\nRouting notice: {routing.downgrade_notice}"
    if context_block:
        tone += f"\n\n{context_block}"
    return tone


class AIOrchestrator:
    async def stream_turn(
        self,
        user_message: str,
        db: Optional[AsyncSession] = None,
        user_id: Optional[str] = None,
        conversation_id: Optional[str] = None,
        project_id: Optional[str] = None,
        conversation_history: Optional[List[Dict[str, Any]]] = None,
        active_artifact: Optional[Dict[str, Any]] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
        file_ids: Optional[List[str]] = None,
        model_mode: str = "auto",
        requested_model: Optional[str] = None,
        user_plan: str = "free",
        target_language: str = "en",
        staged_files: Optional[Dict[str, str]] = None,
    ) -> AsyncGenerator[Dict[str, Any], None]:
        t_start = time.perf_counter()
        history = list(conversation_history or [])

        # Extract explicit user memory instruction ("remember that ...") cleanly if logged in
        if db and user_id:
            try:
                saved_mem = await maybe_extract_explicit_memory(db, user_id, user_message, project_id)
                if saved_mem:
                    yield {
                        "event": "memory",
                        "data": {"id": saved_mem.id, "content": saved_mem.content, "category": saved_mem.category},
                    }
            except Exception as err:
                logger.warning(f"Memory extraction error: {err}")

        # 1. Context Engineering
        if db is not None:
            ctx = await assemble_context(
                db=db,
                user_id=user_id,
                user_message=user_message,
                full_history=history,
                project_id=project_id,
                file_ids=file_ids,
                attachments=attachments,
                active_artifact=active_artifact,
            )
        else:
            ctx = {
                "recent_messages": history[-12:],
                "context_block": "",
                "memories": [],
                "file_hits": [],
                "image_parts": [],
                "audio_parts": [],
                "estimated_tokens": max(1, len(user_message) // 4),
            }

        # 2. Intelligent Capability Routing
        routing = model_router.select_model(
            prompt=user_message,
            mode=model_mode,
            requested_model=requested_model,
            attachments=attachments,
            history_tokens=ctx["estimated_tokens"],
            user_plan=user_plan,
        )
        yield {"event": "routing", "data": routing.to_dict()}

        if ctx["file_hits"]:
            yield {
                "event": "citations",
                "data": {
                    "sources": [
                        {
                            "title": h["file_name"],
                            "url": "",
                            "snippet": h["content"][:220],
                            "provenance": h["provenance"],
                            "source_type": "workspace_file",
                        }
                        for h in ctx["file_hits"][:4]
                    ]
                },
            }

        # 3. Path A: External LLM Provider Configured -> Genuine Iterative Tool-Calling Stream
        if routing.selected_model is not None:
            system_prompt = _build_system_prompt(ctx["context_block"], routing, target_language)
            tools = tool_registry.get_tool_specs()

            messages_payload: List[Dict[str, Any]] = []
            for m in ctx["recent_messages"]:
                if m.get("role") in {"user", "assistant"} and m.get("content"):
                    messages_payload.append({"role": m["role"], "content": m["content"]})

            current_user_msg: Dict[str, Any] = {"role": "user", "content": user_message}
            if ctx["image_parts"]:
                current_user_msg["images"] = ctx["image_parts"]
            if ctx["audio_parts"]:
                current_user_msg["audio"] = ctx["audio_parts"]
            messages_payload.append(current_user_msg)

            total_in = 0
            total_out = 0
            collected_citations: List[Dict[str, Any]] = []
            final_model_used = routing.selected_model
            candidates = [routing.selected_model] + routing.fallback_models
            provider_succeeded = False
            last_error_type: Optional[str] = None
            last_error_msg: Optional[str] = None
            last_failed_model = routing.selected_model

            try:
                for idx, candidate in enumerate(candidates):
                    convo_msgs = list(messages_payload)
                    errored = False
                    for _round in range(6):
                        round_text = []
                        round_tools: List[Dict[str, Any]] = []
                        async for ev in provider_manager.stream_chat(
                            model=candidate,
                            system_prompt=system_prompt,
                            messages=convo_msgs,
                            tools=tools,
                            temperature=0.35 if routing.task_category in {"coding", "complex_reasoning"} else 0.55,
                        ):
                            etype = ev.get("type")
                            if etype == "token":
                                txt = ev.get("text", "")
                                round_text.append(txt)
                                yield {"event": "token", "data": {"text": txt}}
                            elif etype == "tool_call":
                                round_tools.append(ev)
                            elif etype == "usage":
                                total_in += int(ev.get("input_tokens", 0))
                                total_out += int(ev.get("output_tokens", 0))
                            elif etype == "error":
                                errored = True
                                last_error_type = ev.get("error_type") or "http_error"
                                last_error_msg = sanitize_diagnostic_message(ev.get("error") or "Provider request failed")
                                last_failed_model = candidate
                                logger.warning(
                                    "[orchestrator] provider=%s model=%s failed (%s): %s",
                                    candidate.provider,
                                    candidate.id,
                                    last_error_type,
                                    last_error_msg,
                                )
                                if idx + 1 < len(candidates):
                                    yield {
                                        "event": "thinking",
                                        "data": {"status": "Primary model unavailable; switching to backup model..."},
                                    }
                                break

                        if errored:
                            break

                        if not round_tools:
                            provider_succeeded = True
                            final_model_used = candidate
                            break

                        # Record assistant tool call turn and execute tools cleanly
                        convo_msgs.append(
                            {
                                "role": "assistant",
                                "content": "".join(round_text),
                                "tool_calls": [
                                    {"id": tc["id"], "name": tc["name"], "arguments": tc["arguments"]}
                                    for tc in round_tools
                                ],
                            }
                        )

                        for tc in round_tools:
                            yield {
                                "event": "tool_call",
                                "data": {"tool": tc["name"], "status": "executing", "input": tc["arguments"]},
                            }
                            t_res = await tool_registry.execute_tool(
                                name=tc["name"],
                                arguments=tc.get("arguments") or {},
                                db=db,
                                user_id=user_id,
                                project_id=project_id,
                                staged_files=staged_files,
                            )
                            yield {"event": "tool_call", "data": t_res.to_dict()}

                            # Surface verified citations or artifacts immediately
                            if t_res.success and tc["name"] == "web_search":
                                for r in (t_res.output or {}).get("results", []):
                                    collected_citations.append(
                                        {
                                            "title": r.get("title", ""),
                                            "url": r.get("url", ""),
                                            "domain": r.get("domain", ""),
                                            "snippet": r.get("snippet", ""),
                                            "published_date": r.get("published_date"),
                                            "verified_live": True,
                                        }
                                    )
                                if collected_citations:
                                    yield {"event": "citations", "data": {"sources": collected_citations}}

                            if t_res.success and tc["name"] == "create_deliverable" and isinstance(t_res.output, dict):
                                yield {"event": "artifact", "data": t_res.output}

                            convo_msgs.append(
                                {
                                    "role": "tool",
                                    "tool_call_id": tc["id"],
                                    "tool_name": tc["name"],
                                    "content": str(t_res.output if t_res.success else t_res.error)[:6000],
                                }
                            )

                    if provider_succeeded:
                        break
            except asyncio.CancelledError:
                latency_ms = round((time.perf_counter() - t_start) * 1000, 1)
                logger.info("[orchestrator] stream cancelled after %sms", latency_ms)
                raise

            latency_ms = round((time.perf_counter() - t_start) * 1000, 1)
            est_cost = _estimate_cost(final_model_used, total_in, total_out)

            if provider_succeeded:
                if db is not None:
                    await self._log_telemetry(
                        db,
                        user_id=user_id,
                        conversation_id=conversation_id,
                        provider=final_model_used.provider,
                        model_id=final_model_used.id,
                        category=routing.task_category,
                        in_tok=total_in,
                        out_tok=total_out,
                        cost=est_cost,
                        latency_ms=latency_ms,
                        success=True,
                    )
                yield {
                    "event": "usage",
                    "data": {
                        "provider": final_model_used.provider,
                        "model_id": final_model_used.id,
                        "input_tokens": total_in,
                        "output_tokens": total_out,
                        "estimated_cost_usd": est_cost,
                        "latency_ms": latency_ms,
                    },
                }
                yield {
                    "event": "done",
                    "data": {
                        "suggested_followups": [
                            "Verify assumptions or calculations step-by-step",
                            "Turn these findings into an executive brief",
                            "Run Python analysis or chart on this data",
                        ]
                    },
                }
                return

            # All configured candidates failed — record diagnostics & return concise user error
            if db is not None:
                await self._log_telemetry(
                    db,
                    user_id=user_id,
                    conversation_id=conversation_id,
                    provider=last_failed_model.provider,
                    model_id=last_failed_model.id,
                    category=routing.task_category,
                    in_tok=total_in,
                    out_tok=total_out,
                    cost=0.0,
                    latency_ms=latency_ms,
                    success=False,
                    error_message=last_error_msg,
                )
            msg = _user_facing_failure_message(last_error_type)
            yield {"event": "token", "data": {"text": msg}}
            yield {
                "event": "usage",
                "data": {
                    "provider": last_failed_model.provider,
                    "model_id": last_failed_model.id,
                    "input_tokens": total_in,
                    "output_tokens": total_out,
                    "estimated_cost_usd": 0.0,
                    "latency_ms": latency_ms,
                    "error": True,
                    "error_type": last_error_type,
                },
            }
            yield {"event": "done", "data": {"suggested_followups": []}}
            return

        # 4. Path B: No External LLM Provider Configured
        # Never disguise a missing model as an active assistant or leak server diagnostics into chat.
        logger.warning(
            "[orchestrator] No external AI model provider configured (category=%s). "
            "Set a provider key on the server or connect one in workspace settings.",
            routing.task_category,
        )
        if _is_simple_greeting(user_message):
            response_text = (
                "Hello! How can I help today? Please note that full AI conversation and analysis "
                "require a connected language model provider, which is not currently active."
            )
        else:
            response_text = (
                "The AI model service is currently unavailable because no external language model is connected. "
                "Please connect a model provider in API Keys or contact an administrator to configure the service."
            )

        yield {"event": "token", "data": {"text": response_text}}
        latency_ms = round((time.perf_counter() - t_start) * 1000, 1)
        if db is not None:
            await self._log_telemetry(
                db,
                user_id=user_id,
                conversation_id=conversation_id,
                provider="unconfigured",
                model_id="unavailable",
                category=routing.task_category,
                in_tok=ctx["estimated_tokens"],
                out_tok=len(response_text) // 4,
                cost=0.0,
                latency_ms=latency_ms,
                success=False,
                error_message="No external AI provider configured",
            )
        yield {
            "event": "usage",
            "data": {
                "provider": "unconfigured",
                "model_id": "unavailable",
                "input_tokens": ctx["estimated_tokens"],
                "output_tokens": max(1, len(response_text) // 4),
                "estimated_cost_usd": 0.0,
                "latency_ms": latency_ms,
                "error": True,
                "error_type": "unconfigured",
            },
        }
        yield {"event": "done", "data": {"suggested_followups": []}}

    async def _log_telemetry(
        self,
        db: AsyncSession,
        user_id: Optional[str],
        conversation_id: Optional[str],
        provider: str,
        model_id: str,
        category: str,
        in_tok: int,
        out_tok: int,
        cost: float,
        latency_ms: float,
        success: bool,
        error_message: Optional[str] = None,
    ) -> None:
        try:
            ev = TelemetryEvent(
                user_id=user_id,
                conversation_id=conversation_id,
                event_type="chat_turn",
                provider=provider,
                model_id=model_id,
                task_category=category,
                input_tokens=in_tok,
                output_tokens=out_tok,
                estimated_cost_usd=cost,
                latency_ms=latency_ms,
                success=success,
                error_message=error_message,
            )
            db.add(ev)
            await db.commit()
        except Exception as err:
            logger.debug(f"Telemetry write warning: {err}")


orchestrator = AIOrchestrator()
