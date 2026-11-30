import json
import json
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.models.user import User
from app.models.conversation import Conversation, Message
from app.models.artifact import Artifact, ArtifactVersion
from app.schemas.conversation import (
    ConversationResponse, ConversationListItem, ConversationCreate,
    MessageResponse, MessageCreate, ChatStreamRequest
)
from app.services.auth_service import get_current_user, get_current_user_optional
from app.services.billing_service import consume_credits, check_user_entitlement
from app.services.ai_gateway import ai_gateway

router = APIRouter(prefix="/conversations", tags=["Conversations"])

@router.get("", response_model=List[ConversationListItem])
async def list_conversations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = (
        select(Conversation)
        .options(selectinload(Conversation.messages))
        .where(Conversation.user_id == current_user.id, Conversation.is_archived == False)
        .order_by(desc(Conversation.updated_at))
    )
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
    db: AsyncSession = Depends(get_db)
):
    conv = Conversation(
        user_id=current_user.id,
        project_id=payload.project_id,
        title=payload.title or "New Business Discussion",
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

    # Re-query with eager load for return
    q = select(Conversation).options(selectinload(Conversation.messages)).where(Conversation.id == conv.id)
    res = await db.execute(q)
    return res.scalar_one()

@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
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

@router.delete("/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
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
    payload: ChatStreamRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    """
    SSE stream endpoint for natural conversational intelligence, tool execution,
    context continuity, and structured deliverable synthesis.
    """
    user_text = (payload.message or payload.prompt or "").strip()
    if not user_text:
        raise HTTPException(status_code=400, detail="Prompt or message is required")

    # Enforce billing entitlement if user is logged in
    if current_user:
        await check_user_entitlement(current_user.id, action_type="chat_interaction", cost_credits=1, db=db)

    # Ensure conversation exists and load prior context
    conversation_id = payload.conversation_id
    conversation_history: List[dict] = []
    active_artifact_dict: Optional[dict] = None

    if current_user:
        if conversation_id:
            # Verify ownership
            check_q = select(Conversation).where(Conversation.id == conversation_id, Conversation.user_id == current_user.id)
            check_res = await db.execute(check_q)
            existing_conv = check_res.scalar_one_or_none()
            if not existing_conv:
                conversation_id = None

        if not conversation_id:
            # Create new persistent conversation
            conv_title = user_text[:35] + ("..." if len(user_text) > 35 else "")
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
            # Retrieve recent conversation history for context continuation
            history_q = (
                select(Message)
                .where(Message.conversation_id == conversation_id)
                .order_by(desc(Message.created_at))
                .limit(10)
            )
            h_res = await db.execute(history_q)
            prior_msgs = list(reversed(h_res.scalars().all()))
            conversation_history = [{"role": m.role, "content": m.content} for m in prior_msgs]

        # Retrieve active artifact context if provided
        if payload.active_artifact_id:
            art_q = select(Artifact).where(Artifact.id == payload.active_artifact_id, Artifact.user_id == current_user.id)
            art_res = await db.execute(art_q)
            art_obj = art_res.scalar_one_or_none()
            if art_obj:
                active_artifact_dict = {
                    "id": art_obj.id,
                    "title": art_obj.title,
                    "artifact_type": art_obj.artifact_type,
                    "structured_content": art_obj.structured_content,
                    "content_markdown": art_obj.content_markdown
                }

        # Persist incoming user message to database
        user_msg = Message(
            conversation_id=conversation_id,
            role="user",
            content=user_text,
            attachments=payload.attachments,
        )
        db.add(user_msg)
        await db.commit()

        # Deduct 1 credit for chat interaction
        await consume_credits(
            user_id=current_user.id,
            action_type="chat_interaction",
            cost_credits=1,
            meta_info={"conversation_id": conversation_id},
            db=db
        )

    async def event_generator():
        accumulated_text = ""
        tool_calls_executed = []
        created_artifact_id = None
        followups = []

        async for event in ai_gateway.stream_orchestration(
            user_message=user_text,
            conversation_history=conversation_history,
            active_artifact=active_artifact_dict
        ):
            ev_type = event.get("event")
            ev_data = event.get("data", {})

            if ev_type == "token":
                accumulated_text += ev_data.get("text", "")
            elif ev_type == "tool_call":
                tool_calls_executed.append(ev_data)
            elif ev_type == "done":
                followups = ev_data.get("suggested_followups", [])

            # Handle Artifact creation on backend
            if ev_type == "artifact" and current_user and conversation_id:
                art_data = ev_data
                artifact = Artifact(
                    user_id=current_user.id,
                    project_id=payload.project_id,
                    conversation_id=conversation_id,
                    artifact_type=art_data.get("artifact_type", "document"),
                    title=art_data.get("title", "Business Deliverable"),
                    structured_content=art_data.get("structured_content", {}),
                    content_markdown=art_data.get("content_markdown", ""),
                    source_references=art_data.get("source_references", []),
                    meta_info={"model": "gemini-2.5-flash", "created_via": "chat_stream"}
                )
                db.add(artifact)
                await db.commit()
                await db.refresh(artifact)

                # Save initial version
                initial_v = ArtifactVersion(
                    artifact_id=artifact.id,
                    version_number=1,
                    title=artifact.title,
                    structured_content=artifact.structured_content,
                    content_markdown=artifact.content_markdown,
                    change_summary="Initial synthesis"
                )
                db.add(initial_v)
                await db.commit()

                created_artifact_id = artifact.id
                ev_data["id"] = artifact.id
                ev_data["version"] = 1

            # Format SSE payload
            yield f"event: {ev_type}\ndata: {json.dumps(ev_data)}\n\n"

        # Save assistant message to DB
        if current_user and conversation_id:
            assistant_msg = Message(
                conversation_id=conversation_id,
                role="assistant",
                content=accumulated_text,
                tool_calls=tool_calls_executed,
                suggested_followups=followups,
            )
            db.add(assistant_msg)
            
            # Update conversation timestamp
            up_q = select(Conversation).where(Conversation.id == conversation_id)
            up_res = await db.execute(up_q)
            c_to_update = up_res.scalar_one_or_none()
            if c_to_update:
                c_to_update.updated_at = datetime.utcnow()
                db.add(c_to_update)

            await db.commit()

        yield f"event: complete\ndata: {json.dumps({'conversation_id': conversation_id, 'artifact_id': created_artifact_id})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
