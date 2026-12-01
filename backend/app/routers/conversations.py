import json
from datetime import datetime
from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Request, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, delete as sa_delete
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.user import User
from app.models.conversation import Conversation, Message
from app.models.artifact import Artifact, ArtifactVersion
from app.models.knowledge import KnowledgeFile
from app.schemas.conversation import (
    ConversationResponse,
    ConversationListItem,
    ConversationCreate,
    ConversationUpdate,
    ConversationBranchRequest,
    ChatStreamRequest,
)
from app.services.auth_service import get_current_user, get_current_user_optional
from app.services.billing_service import consume_credits, check_user_entitlement, get_or_create_user_subscription
from app.services.ai_gateway import ai_gateway

from app.runtime.credentials import (
    resolve_credentials_for_request,
    set_effective_credentials,
    reset_effective_credentials,
)

router = APIRouter(prefix="/conversations", tags=["Conversations"])


@router.get("", response_model=List[ConversationListItem])
async def list_conversations(
    search: Optional[str] = Query(default=None),
    include_archived: bool = Query(default=False),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = (
        select(Conversation)
        .options(selectinload(Conversation.messages))
        .where(Conversation.user_id == current_user.id)
    )
    if not include_archived:
        query = query.where(Conversation.is_archived == False)
    if search and search.strip():
        query = query.where(Conversation.title.ilike(f"%{search.strip()}%"))

    query = query.order_by(desc(Conversation.is_pinned), desc(Conversation.updated_at))
    result = await db.execute(query)
    conversations = result.scalars().all()

    items = []
    for c in conversations:
        last_m = c.messages[-1] if c.messages else None
        items.append(
            ConversationListItem(
                id=c.id,
                title=c.title,
                project_id=c.project_id,
                is_archived=c.is_archived,
                is_pinned=getattr(c, "is_pinned", False),
                last_message_preview=last_m.content[:80] if last_m else None,
                message_count=len(c.messages) if c.messages else 0,
                updated_at=c.updated_at,
            )
        )
    return items


@router.post("", response_model=ConversationResponse)
async def create_conversation(
    payload: ConversationCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    conv = Conversation(
        user_id=current_user.id,
        project_id=payload.project_id,
        title=payload.title or "New Conversation",
    )
    db.add(conv)
    await db.commit()
    await db.refresh(conv)

    if payload.initial_message:
        msg = Message(
            conversation_id=conv.id,
            role="user",
            content=payload.initial_message,
        )
        db.add(msg)
        await db.commit()

    q = select(Conversation).options(selectinload(Conversation.messages)).where(Conversation.id == conv.id)
    res = await db.execute(q)
    return res.scalar_one()


@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = (
        select(Conversation)
        .options(selectinload(Conversation.messages))
        .where(Conversation.id == conversation_id, Conversation.user_id == current_user.id)
    )
    res = await db.execute(query)
    conv = res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv


@router.patch("/{conversation_id}", response_model=ConversationResponse)
async def update_conversation(
    conversation_id: str,
    payload: ConversationUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = (
        select(Conversation)
        .options(selectinload(Conversation.messages))
        .where(Conversation.id == conversation_id, Conversation.user_id == current_user.id)
    )
    res = await db.execute(query)
    conv = res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if payload.title is not None:
        conv.title = payload.title.strip() or conv.title
    if payload.is_archived is not None:
        conv.is_archived = payload.is_archived
    if payload.is_pinned is not None:
        conv.is_pinned = payload.is_pinned

    conv.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(conv)
    return conv


@router.post("/{conversation_id}/branch", response_model=ConversationResponse)
async def branch_conversation(
    conversation_id: str,
    payload: ConversationBranchRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = (
        select(Conversation)
        .options(selectinload(Conversation.messages))
        .where(Conversation.id == conversation_id, Conversation.user_id == current_user.id)
    )
    res = await db.execute(query)
    src = res.scalar_one_or_none()
    if not src:
        raise HTTPException(status_code=404, detail="Conversation not found")

    branch = Conversation(
        user_id=current_user.id,
        project_id=src.project_id,
        title=payload.title or f"{src.title} (Branch)",
        parent_conversation_id=src.id,
        branched_from_message_id=payload.up_to_message_id,
    )
    db.add(branch)
    await db.flush()

    for m in src.messages:
        db.add(
            Message(
                conversation_id=branch.id,
                role=m.role,
                content=m.content,
                tool_calls=m.tool_calls,
                suggested_followups=m.suggested_followups,
                attachments=m.attachments,
                citations=m.citations,
                model_id=m.model_id,
                provider=m.provider,
            )
        )
        if payload.up_to_message_id and m.id == payload.up_to_message_id:
            break

    await db.commit()
    q = select(Conversation).options(selectinload(Conversation.messages)).where(Conversation.id == branch.id)
    return (await db.execute(q)).scalar_one()


@router.delete("/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Conversation).where(Conversation.id == conversation_id, Conversation.user_id == current_user.id)
    res = await db.execute(query)
    conv = res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    await db.delete(conv)
    await db.commit()
    return {"message": "Conversation deleted successfully"}


@router.post("/chat/stream")
async def chat_stream(
    request: Request,
    payload: ChatStreamRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """
    SSE stream endpoint for general + professional conversational AI:
    - Multi-provider capability routing
    - Full multi-turn context continuity & edit/regenerate truncation
    - Uploaded file RAG + multimodal image/audio parts
    - Real tool execution (web search, Python sandbox, AST math, dataset profiling)
    - Server-side billing check & post-completion credit deduction
    """
    user_text = (payload.message or payload.prompt or "").strip()
    if not user_text:
        raise HTTPException(status_code=400, detail="Prompt or message is required")

    user_plan = "free"
    if current_user:
        _, plan = await check_user_entitlement(
            current_user.id, action_type="chat_interaction", cost_credits=1, db=db
        )
        user_plan = plan.id if plan else "free"

    conversation_id = payload.conversation_id
    conversation_history: List[dict] = list(payload.history or [])
    active_artifact_dict: Optional[dict] = None
    staged_files: Dict[str, str] = {}

    if current_user:
        if conversation_id:
            check_q = select(Conversation).where(
                Conversation.id == conversation_id, Conversation.user_id == current_user.id
            )
            existing_conv = (await db.execute(check_q)).scalar_one_or_none()
            if not existing_conv:
                conversation_id = None

        if not conversation_id:
            conv_title = user_text[:48] + ("..." if len(user_text) > 48 else "")
            conv = Conversation(
                user_id=current_user.id,
                project_id=payload.project_id,
                title=conv_title,
            )
            db.add(conv)
            await db.commit()
            await db.refresh(conv)
            conversation_id = conv.id
        else:
            # Handle edit/resubmit or regenerate truncation cleanly
            history_q = (
                select(Message)
                .where(Message.conversation_id == conversation_id)
                .order_by(Message.created_at.asc())
            )
            prior_msgs = list((await db.execute(history_q)).scalars().all())
            if payload.truncate_after_message_id:
                cutoff_idx = next(
                    (i for i, m in enumerate(prior_msgs) if m.id == payload.truncate_after_message_id),
                    None,
                )
                if cutoff_idx is not None:
                    to_delete = [m.id for m in prior_msgs[cutoff_idx:]]
                    if to_delete:
                        await db.execute(sa_delete(Message).where(Message.id.in_(to_delete)))
                        await db.commit()
                    prior_msgs = prior_msgs[:cutoff_idx]

            conversation_history = [{"role": m.role, "content": m.content} for m in prior_msgs[-30:]]

        # Active artifact retrieval
        if payload.active_artifact_id:
            art_q = select(Artifact).where(
                Artifact.id == payload.active_artifact_id, Artifact.user_id == current_user.id
            )
            art_obj = (await db.execute(art_q)).scalar_one_or_none()
            if art_obj:
                active_artifact_dict = {
                    "id": art_obj.id,
                    "title": art_obj.title,
                    "artifact_type": art_obj.artifact_type,
                    "structured_content": art_obj.structured_content,
                    "content_markdown": art_obj.content_markdown,
                }

        # Stage user-owned files for Python sandbox access
        if payload.file_ids:
            fres = await db.execute(
                select(KnowledgeFile).where(
                    KnowledgeFile.user_id == current_user.id,
                    KnowledgeFile.id.in_(payload.file_ids),
                )
            )
            for kf in fres.scalars().all():
                staged_files[kf.file_name] = kf.storage_path

        user_msg = Message(
            conversation_id=conversation_id,
            role="user",
            content=user_text,
            attachments=payload.attachments,
            is_edited=bool(payload.truncate_after_message_id),
        )
        db.add(user_msg)
        await db.commit()

    async def event_generator():
        creds = await resolve_credentials_for_request(
            db=db,
            user_id=current_user.id if current_user else None,
            request=request,
        )
        cred_token = set_effective_credentials(creds)
        try:
            accumulated_text = ""
            tool_calls_executed = []
            collected_citations = []
            created_artifact_id = None
            followups = []
            used_model_id = "unavailable"
            used_provider = "unconfigured"
            used_in_tokens = 0
            used_out_tokens = 0
            used_latency_ms = 0.0
            turn_failed = False

            async for event in ai_gateway.stream_orchestration(
                user_message=user_text,
                conversation_history=conversation_history,
                active_artifact=active_artifact_dict,
                db=db,
                user_id=current_user.id if current_user else None,
                conversation_id=conversation_id,
                project_id=payload.project_id,
                attachments=payload.attachments,
                file_ids=payload.file_ids,
                model_mode=payload.model_mode,
                requested_model=payload.requested_model,
                user_plan=user_plan,
                target_language=payload.target_language or "en",
                staged_files=staged_files,
            ):
                ev_type = event.get("event")
                ev_data = event.get("data", {})

                if ev_type == "token":
                    accumulated_text += ev_data.get("text", "")
                elif ev_type == "tool_call":
                    tool_calls_executed.append(ev_data)
                elif ev_type == "citations":
                    collected_citations = ev_data.get("sources", [])
                elif ev_type == "usage":
                    used_model_id = ev_data.get("model_id", used_model_id)
                    used_provider = ev_data.get("provider", used_provider)
                    used_in_tokens = ev_data.get("input_tokens", 0)
                    used_out_tokens = ev_data.get("output_tokens", 0)
                    used_latency_ms = ev_data.get("latency_ms", 0.0)
                    if ev_data.get("error"):
                        turn_failed = True
                elif ev_type == "done":
                    followups = ev_data.get("suggested_followups", [])
                    if conversation_id:
                        ev_data["conversation_id"] = conversation_id

                if ev_type == "artifact" and current_user and conversation_id:
                    art_data = ev_data
                    artifact = Artifact(
                        user_id=current_user.id,
                        project_id=payload.project_id,
                        conversation_id=conversation_id,
                        artifact_type=art_data.get("artifact_type", "document"),
                        title=art_data.get("title", "Workspace Deliverable"),
                        structured_content=art_data.get("structured_content", {}),
                        content_markdown=art_data.get("content_markdown", ""),
                        source_references=collected_citations,
                        meta_info={"model": used_model_id, "created_via": "chat_stream"},
                    )
                    db.add(artifact)
                    await db.commit()
                    await db.refresh(artifact)

                    initial_v = ArtifactVersion(
                        artifact_id=artifact.id,
                        version_number=1,
                        title=artifact.title,
                        structured_content=artifact.structured_content,
                        content_markdown=artifact.content_markdown,
                        change_summary="Initial synthesis",
                    )
                    db.add(initial_v)
                    await db.commit()

                    created_artifact_id = artifact.id
                    ev_data["id"] = artifact.id
                    ev_data["version"] = 1

                yield f"event: {ev_type}\ndata: {json.dumps(ev_data)}\n\n"

            # Persist assistant turn & deduct credit only when real output completed
            if current_user and conversation_id and (accumulated_text or created_artifact_id):
                assistant_msg = Message(
                    conversation_id=conversation_id,
                    role="assistant",
                    content=accumulated_text,
                    tool_calls=tool_calls_executed,
                    suggested_followups=followups,
                    citations=collected_citations,
                    model_id=used_model_id,
                    provider=used_provider,
                    input_tokens=used_in_tokens,
                    output_tokens=used_out_tokens,
                    latency_ms=used_latency_ms,
                )
                db.add(assistant_msg)

                conv_obj = (await db.execute(select(Conversation).where(Conversation.id == conversation_id))).scalar_one_or_none()
                if conv_obj:
                    conv_obj.updated_at = datetime.utcnow()
                    db.add(conv_obj)

                if not turn_failed and used_provider not in {"unconfigured", "local"}:
                    await consume_credits(
                        user_id=current_user.id,
                        action_type="chat_interaction",
                        cost_credits=1,
                        meta_info={"conversation_id": conversation_id, "model": used_model_id},
                        db=db,
                    )

            yield f"event: complete\ndata: {json.dumps({'conversation_id': conversation_id, 'artifact_id': created_artifact_id})}\n\n"
        finally:
            reset_effective_credentials(cred_token)

    return StreamingResponse(event_generator(), media_type="text/event-stream")
