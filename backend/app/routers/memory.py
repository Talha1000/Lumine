"""
Persistent User & Project Memory Management Endpoints.
Provides transparent user review, editing, creation, and deletion controls.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.knowledge import UserMemory
from app.models.user import User
from app.services.auth_service import get_current_user
from app.services.memory_service import create_or_update_memory, list_memories

router = APIRouter(prefix="/memory", tags=["Memory & Personalization"])


class MemoryCreateRequest(BaseModel):
    content: str = Field(..., min_length=3, max_length=600)
    category: str = Field(default="preference")
    project_id: Optional[str] = None


class MemoryUpdateRequest(BaseModel):
    content: Optional[str] = Field(default=None, min_length=3, max_length=600)
    category: Optional[str] = None
    is_active: Optional[bool] = None


@router.get("")
async def get_memories(
    project_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    items = await list_memories(db, current_user.id, project_id)
    return [
        {
            "id": m.id,
            "category": m.category,
            "content": m.content,
            "project_id": m.project_id,
            "source": m.source,
            "updated_at": m.updated_at.isoformat(),
        }
        for m in items
    ]


@router.post("")
async def add_memory(
    payload: MemoryCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    mem = await create_or_update_memory(
        db=db,
        user_id=current_user.id,
        content=payload.content,
        category=payload.category,
        project_id=payload.project_id,
        source="explicit",
    )
    return {
        "id": mem.id,
        "category": mem.category,
        "content": mem.content,
        "project_id": mem.project_id,
        "source": mem.source,
        "updated_at": mem.updated_at.isoformat(),
    }


@router.patch("/{memory_id}")
async def update_memory(
    memory_id: str,
    payload: MemoryUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(UserMemory).where(UserMemory.id == memory_id, UserMemory.user_id == current_user.id)
    )
    mem = res.scalar_one_or_none()
    if not mem:
        raise HTTPException(status_code=404, detail="Memory item not found.")

    if payload.content is not None:
        mem.content = payload.content.strip()
    if payload.category is not None:
        mem.category = payload.category
    if payload.is_active is not None:
        mem.is_active = payload.is_active

    await db.commit()
    await db.refresh(mem)
    return {
        "id": mem.id,
        "category": mem.category,
        "content": mem.content,
        "is_active": mem.is_active,
        "updated_at": mem.updated_at.isoformat(),
    }


@router.delete("/{memory_id}")
async def delete_memory(
    memory_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(UserMemory).where(UserMemory.id == memory_id, UserMemory.user_id == current_user.id)
    )
    mem = res.scalar_one_or_none()
    if not mem:
        raise HTTPException(status_code=404, detail="Memory item not found.")

    await db.delete(mem)
    await db.commit()
    return {"success": True, "message": "Memory deleted."}
