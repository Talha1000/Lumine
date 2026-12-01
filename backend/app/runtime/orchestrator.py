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

import logging
import re
import time
from typing import Any, AsyncGenerator, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.telemetry import TelemetryEvent
from app.runtime.model_registry import ModelCapability
from app.runtime.providers import provider_manager
from app.runtime.router import model_router, RoutingDecision
from app.services.context_engine import assemble_context
from app.services.business_intelligence import business_intelligence
from app.services.memory_service import maybe_extract_explicit_memory
from app.services.tool_registry import tool_registry

logger = logging.getLogger("lumine.orchestrator")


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

            for candidate in candidates:
                convo_msgs = list(messages_payload)
                errored = False
                for _round in range(4):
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
                            yield {"event": "thinking", "data": {"status": f"Provider warning ({candidate.display_name}): {ev.get('error')}"}}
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

        # 4. Path B: No External LLM Provider Key Available (or all upstream providers errored)
        # Execute real deterministic local tools truthfully without pretending live LLM prose!
        async for ev in self._run_deterministic_local_runtime(
            user_message=user_message,
            routing=routing,
            ctx=ctx,
            db=db,
            user_id=user_id,
            conversation_id=conversation_id,
            project_id=project_id,
            staged_files=staged_files,
            t_start=t_start,
        ):
            yield ev

    async def _run_deterministic_local_runtime(
        self,
        user_message: str,
        routing: RoutingDecision,
        ctx: Dict[str, Any],
        db: Optional[AsyncSession],
        user_id: Optional[str],
        conversation_id: Optional[str],
        project_id: Optional[str],
        staged_files: Optional[Dict[str, str]],
        t_start: float,
    ) -> AsyncGenerator[Dict[str, Any], None]:
        msg_lower = user_message.lower().strip()
        summary_chunks: List[str] = []
        citations: List[Dict[str, Any]] = []
        artifact_emitted = False

        # A. Explicit Python code block -> execute in real sandbox!
        code_match = re.search(r"```(?:python|py)?\s*\n(.*?)```", user_message, re.DOTALL | re.IGNORECASE)
        if code_match:
            code_body = code_match.group(1).strip()
            t_res = await tool_registry.execute_tool("run_python", {"code": code_body}, staged_files=staged_files)
            yield {"event": "tool_call", "data": t_res.to_dict()}
            if t_res.success:
                out = t_res.output or {}
                summary_chunks.append(
                    f"**Python Sandbox Output** *(exit 0 in {out.get('execution_ms')}ms)*:\n```text\n{out.get('stdout') or '(no stdout)'}\n```"
                )
                for gf in out.get("generated_files", []):
                    summary_chunks.append(f"- Generated file: [{gf['file_name']}]({gf['url']})")
            else:
                summary_chunks.append(f"**Python Sandbox Error**:\n```text\n{t_res.error}\n```")

        # B. Pure mathematical expression -> run AST-safe deterministic evaluator
        elif re.fullmatch(r"[\d\.\+\-\*\/\(\)\s\^]+", msg_lower) or re.match(r"^(?:calculate|compute|eval)\s+(.+)$", msg_lower):
            expr = re.sub(r"^(?:calculate|compute|eval)\s+", "", user_message.strip(), flags=re.IGNORECASE).replace("^", "**")
            t_res = await tool_registry.execute_tool("calculate_math", {"expression": expr})
            yield {"event": "tool_call", "data": t_res.to_dict()}
            if t_res.success:
                summary_chunks.append(f"**Deterministic Calculation**\n\n`{expr}` = **`{t_res.output['result']}`**")
            else:
                summary_chunks.append(f"Calculation error: `{t_res.error}`")

        # C. Uploaded file chunks retrieved -> surface verified file excerpts
        if ctx["file_hits"]:
            excerpts = "\n\n".join(
                f"- **{h['provenance']}** *(score {h['score']})*:\n  > {h['content'][:280].replace(chr(10), ' ')}"
                for h in ctx["file_hits"][:3]
            )
            summary_chunks.append(f"**Relevant Excerpts From Uploaded Files**\n\n{excerpts}")

        # D. Live web research when explicitly requested or routing=research
        if routing.task_category == "research" or msg_lower.startswith(("search ", "look up ")):
            q_clean = re.sub(r"^(?:search the web for|search for|search|look up)\s+", "", user_message.strip(), flags=re.IGNORECASE)
            t_res = await tool_registry.execute_tool("web_search", {"query": q_clean, "max_results": 4})
            yield {"event": "tool_call", "data": t_res.to_dict()}
            if t_res.success and (t_res.output or {}).get("results"):
                results = t_res.output["results"]
                citations = [
                    {
                        "title": r["title"],
                        "url": r["url"],
                        "domain": r["domain"],
                        "snippet": r["snippet"],
                        "published_date": r.get("published_date"),
                        "verified_live": True,
                    }
                    for r in results
                ]
                yield {"event": "citations", "data": {"sources": citations}}
                bullets = "\n".join(f"- [{r['title']}]({r['url']}) — {r['snippet'][:180]}" for r in results)
                summary_chunks.append(f"**Live Web Search Results** *(via {t_res.output.get('provider')})*:\n\n{bullets}")
            else:
                summary_chunks.append(f"Live web search returned no reachable results ({t_res.error or 'network unavailable'}).")

        # E. Structured deliverable creation when explicitly requested
        if routing.task_category == "deliverable":
            atype = (
                "presentation" if any(k in msg_lower for k in ["slide", "deck", "presentation", "pptx"])
                else "spreadsheet" if any(k in msg_lower for k in ["spreadsheet", "excel", "xlsx", "financial model"])
                else "diagram" if any(k in msg_lower for k in ["diagram", "mermaid", "flowchart", "architecture"])
                else "document"
            )
            t_res = await tool_registry.execute_tool(
                "create_deliverable",
                {
                    "artifact_type": atype,
                    "title": business_intelligence.extract_core_topic(user_message) if len(user_message) > 25 else user_message.strip(),
                    "prompt": user_message,
                },
            )
            yield {"event": "tool_call", "data": t_res.to_dict()}
            if t_res.success and isinstance(t_res.output, dict):
                artifact_emitted = True
                yield {"event": "artifact", "data": t_res.output}
                summary_chunks.append(
                    f"Created an editable **{atype}** template artifact on the right canvas (**is_demo_output: true** because no external LLM API key is active)."
                )

        # Honest status notice when no external LLM provider key is configured
        if not summary_chunks:
            summary_chunks.append(
                "**Local Runtime Active (No External AI Model Key Configured)**\n\n"
                "I did not generate a simulated answer because no external language model credential (`GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `XAI_API_KEY`, or `COMPATIBLE_BASE_URL`) is currently configured on this server.\n\n"
                "**What works right now locally without an API key:**\n"
                "- **Python code execution** (send a ```` ```python ```` code block to run data analysis, math, or generate charts)\n"
                "- **Deterministic math** (e.g. `(1450000 * 1.25) / 12`)\n"
                "- **Document & CSV upload / search** (attach PDF, DOCX, XLSX, PPTX, or CSV files)\n"
                "- **Live web search** (when network access is available, e.g. `search latest Python 3.13 release`)\n"
                "- **Editable template deliverables** in Document, Presentation, Spreadsheet, and Diagram studios"
            )
        elif not artifact_emitted and not code_match and not ctx["file_hits"] and not citations:
            pass
        else:
            summary_chunks.append(
                "\n*Note: Synthesized locally via deterministic Lumine tools. Set `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `XAI_API_KEY`, or `COMPATIBLE_BASE_URL` for full frontier model reasoning.*"
            )

        full_text = "\n\n".join(summary_chunks)
        yield {"event": "token", "data": {"text": full_text}}

        latency_ms = round((time.perf_counter() - t_start) * 1000, 1)
        if db is not None:
            await self._log_telemetry(
                db,
                user_id=user_id,
                conversation_id=conversation_id,
                provider="local",
                model_id="deterministic_runtime",
                category=routing.task_category,
                in_tok=ctx["estimated_tokens"],
                out_tok=len(full_text) // 4,
                cost=0.0,
                latency_ms=latency_ms,
                success=True,
            )

        yield {
            "event": "usage",
            "data": {
                "provider": "local",
                "model_id": "deterministic_runtime",
                "input_tokens": ctx["estimated_tokens"],
                "output_tokens": max(1, len(full_text) // 4),
                "estimated_cost_usd": 0.0,
                "latency_ms": latency_ms,
            },
        }
        yield {
            "event": "done",
            "data": {
                "suggested_followups": [
                    "Run a Python pandas calculation",
                    "Upload a PDF, CSV, or XLSX file to query",
                    "Search the web for a recent topic",
                ]
            },
        }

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
