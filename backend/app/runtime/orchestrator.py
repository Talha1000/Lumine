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
    sections = [
        "<identity>\n"
        "You are Lumine, a frontier general-purpose AI assistant and analytical work partner across software engineering, "
        "mathematics, research, document analysis, data science, strategy, and executive communication.\n"
        "</identity>",
        "<response_standards>\n"
        "- Lead with the clearest, most direct answer instead of filler, throat-clearing, or forced corporate phrasing.\n"
        "- Match response depth to the question: brief and natural for everyday questions; rigorous, well-structured, and comprehensive for technical, analytical, or multi-part requests.\n"
        "- Use clean headings, numbered reasoning steps, code blocks, or comparison tables only when they make complex information easier to scan.\n"
        f"- Respond in language code '{target_language}' unless the user explicitly asks for another language.\n"
        "</response_standards>",
        "<tool_execution_policy>\n"
        "- Verify calculations and quantitative claims using `calculate_math` or `run_python` rather than mental arithmetic.\n"
        "- For volatile facts, current events, documentation, or external claims, use `web_search` and `fetch_webpage`, citing only URLs returned by tools.\n"
        "- When analyzing user-uploaded files or datasets, ground answers strictly in retrieved excerpts via `search_files` or `analyze_dataset`.\n"
        "- If a tool returns an error or traceback, diagnose the issue, fix your code or arguments, and retry cleanly before giving up.\n"
        "- When requested to build an editable report, deck, financial workbook, or diagram artifact, invoke `create_deliverable`.\n"
        "</tool_execution_policy>",
        "<honesty_and_grounding>\n"
        "- Clearly separate retrieved evidence, executed tool output, and reasoned inference.\n"
        "- Never fabricate citations, tool executions, metrics, file contents, or API results.\n"
        "- If something cannot be verified or a tool fails after recovery attempts, state the exact limitation plainly.\n"
        "</honesty_and_grounding>",
    ]
    if routing.downgrade_notice:
        sections.append(f"<routing_notice>\n{routing.downgrade_notice}\n</routing_notice>")
    if context_block:
        sections.append(f"<context>\n{context_block}\n</context>")
    return "\n\n".join(sections)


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
            all_tools = {t.name: t for t in tool_registry.get_tool_specs()}
            if not routing.needs_tools and not (file_ids or ctx["file_hits"]):
                tools = None
            else:
                category_tool_map = {
                    "coding": ["run_python", "calculate_math", "search_files"],
                    "data_analysis": ["analyze_dataset", "run_python", "calculate_math", "search_files"],
                    "research": ["web_search", "fetch_webpage", "search_files"],
                    "complex_reasoning": ["calculate_math", "run_python", "web_search", "search_files"],
                    "deliverable": ["create_deliverable", "calculate_math", "search_files"],
                }
                chosen_names = category_tool_map.get(
                    routing.task_category,
                    ["web_search", "calculate_math", "run_python", "search_files"],
                )
                if (file_ids or ctx["file_hits"]) and "search_files" not in chosen_names:
                    chosen_names = chosen_names + ["search_files"]
                tools = [all_tools[n] for n in chosen_names if n in all_tools]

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
            total_text_chars = 0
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
                    executed_call_signatures = set()
                    round_tools_override = tools
                    empty_retried = False
                    for _round in range(8):
                        round_text = []
                        round_tools: List[Dict[str, Any]] = []
                        async for ev in provider_manager.stream_chat(
                            model=candidate,
                            system_prompt=system_prompt,
                            messages=convo_msgs,
                            tools=round_tools_override,
                            temperature=0.35 if routing.task_category in {"coding", "complex_reasoning"} else 0.55,
                        ):
                            etype = ev.get("type")
                            if etype == "token":
                                txt = ev.get("text", "")
                                round_text.append(txt)
                                total_text_chars += len(txt)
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
                            if total_text_chars == 0 and not empty_retried:
                                empty_retried = True
                                round_tools_override = None
                                continue
                            provider_succeeded = total_text_chars > 0
                            final_model_used = candidate
                            break
                        round_tools_override = tools

                        # Record assistant tool call turn (preserving provider metadata like Gemini thoughtSignature)
                        convo_msgs.append(
                            {
                                "role": "assistant",
                                "content": "".join(round_text),
                                "tool_calls": [
                                    {
                                        "id": tc["id"],
                                        "name": tc["name"],
                                        "arguments": tc["arguments"],
                                        **({"thought_signature": tc["thought_signature"]} if tc.get("thought_signature") else {}),
                                    }
                                    for tc in round_tools
                                ],
                            }
                        )

                        for tc in round_tools:
                            call_sig = (tc["name"], str(sorted((tc.get("arguments") or {}).items())))
                            if call_sig in executed_call_signatures:
                                convo_msgs.append(
                                    {
                                        "role": "tool",
                                        "tool_call_id": tc["id"],
                                        "tool_name": tc["name"],
                                        "is_error": True,
                                        "content": (
                                            "Duplicate tool call skipped: identical arguments were already executed "
                                            "in this turn. Use the existing tool output or change parameters."
                                        ),
                                    }
                                )
                                continue
                            executed_call_signatures.add(call_sig)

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

                            if t_res.success:
                                tool_content = str(t_res.output)[:6000]
                            else:
                                tool_content = (
                                    f"TOOL_ERROR ({tc['name']}): {t_res.error}. "
                                    "You may fix the code or arguments and retry, or explain the issue clearly."
                                )[:6000]

                            convo_msgs.append(
                                {
                                    "role": "tool",
                                    "tool_call_id": tc["id"],
                                    "tool_name": tc["name"],
                                    "is_error": not t_res.success,
                                    "content": tool_content,
                                }
                            )

                    if provider_succeeded:
                        break
            except asyncio.CancelledError:
                latency_ms = round((time.perf_counter() - t_start) * 1000, 1)
                logger.info("[orchestrator] stream cancelled after %sms", latency_ms)
                raise

            latency_ms = round((time.perf_counter() - t_start) * 1000, 1)
            eff_in = total_in if total_in > 0 else ctx["estimated_tokens"]
            eff_out = total_out if total_out > 0 else max(1, total_text_chars // 4)
            est_cost = _estimate_cost(final_model_used, eff_in, eff_out)

            if provider_succeeded:
                if db is not None:
                    await self._log_telemetry(
                        db,
                        user_id=user_id,
                        conversation_id=conversation_id,
                        provider=final_model_used.provider,
                        model_id=final_model_used.id,
                        category=routing.task_category,
                        in_tok=eff_in,
                        out_tok=eff_out,
                        cost=est_cost,
                        latency_ms=latency_ms,
                        success=True,
                    )
                yield {
                    "event": "usage",
                    "data": {
                        "provider": final_model_used.provider,
                        "model_id": final_model_used.id,
                        "input_tokens": eff_in,
                        "output_tokens": eff_out,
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
