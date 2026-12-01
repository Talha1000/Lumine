"""
Persistent User & Project Memory Service.

Stores user-approved preferences, project context, and explicit instructions
strictly isolated per user_id, with relevance scoring, conflict updates, and CRUD.
Never dumps raw chat history indiscriminately into long-term memory.
"""

import re
from typing import Any, Dict, List, Optional
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.knowledge import UserMemory
from app.services.file_intelligence import tokenize


MEMORY_PATTERNS = [
    re.compile(r"^\s*(?:please\s+)?remember\s+(?:that\s+)?(.{6,280})$", re.IGNORECASE),
    re.compile(r"^\s*always\s+(?:use|write|respond|keep|format)\s+(.{6,240})$", re.IGNORECASE),
    re.compile(r"^\s*my\s+(?:preferred|default)\s+(.{6,200})$", re.IGNORECASE),
]


async def list_memories(
    db: AsyncSession, user_id: str, project_id: Optional[str] = None
) -> List[UserMemory]:
    q = (
        select(UserMemory)
        .where(UserMemory.user_id == user_id, UserMemory.is_active == True)
        .order_by(desc(UserMemory.updated_at))
    )
    if project_id:
        q = q.where((UserMemory.project_id == project_id) | (UserMemory.project_id.is_(None)))
    res = await db.execute(q)
    return list(res.scalars().all())


async def create_or_update_memory(
    db: AsyncSession,
    user_id: str,
    content: str,
    category: str = "preference",
    project_id: Optional[str] = None,
    source: str = "explicit",
) -> UserMemory:
    cleaned = content.strip()
    existing_rows = await list_memories(db, user_id, project_id)
    new_tokens = set(tokenize(cleaned))

    # Resolve close conflicts by updating matching preference statements
    for row in existing_rows:
        if row.category == category and row.project_id == project_id:
            old_tokens = set(tokenize(row.content))
            if new_tokens and old_tokens:
                overlap = len(new_tokens & old_tokens) / max(1, len(new_tokens | old_tokens))
                if overlap >= 0.65:
                    row.content = cleaned
                    row.source = source
                    db.add(row)
                    await db.commit()
                    await db.refresh(row)
                    return row

    mem = UserMemory(
        user_id=user_id,
        project_id=project_id,
        category=category,
        content=cleaned,
        source=source,
    )
    db.add(mem)
    await db.commit()
    await db.refresh(mem)
    return mem


async def maybe_extract_explicit_memory(
    db: AsyncSession,
    user_id: str,
    user_message: str,
    project_id: Optional[str] = None,
) -> Optional[UserMemory]:
    """Only stores explicit user-requested memories (not every casual message)."""
    for idx, pattern in enumerate(MEMORY_PATTERNS):
        m = pattern.match(user_message.strip())
        if m:
            captured = m.group(0).strip() if idx > 0 else m.group(1).strip()
            cat = "instruction" if idx == 1 else "fact" if idx == 0 else "preference"
            return await create_or_update_memory(
                db=db,
                user_id=user_id,
                content=captured,
                category=cat,
                project_id=project_id,
                source="extracted",
            )
    return None


async def retrieve_relevant_memories(
    db: AsyncSession,
    user_id: str,
    query: str,
    project_id: Optional[str] = None,
    limit: int = 5,
) -> List[Dict[str, Any]]:
    memories = await list_memories(db, user_id, project_id)
    if not memories:
        return []

    q_tokens = set(tokenize(query))
    scored = []
    for mem in memories:
        m_tokens = set(tokenize(mem.content))
        overlap = len(q_tokens & m_tokens) / max(1, len(q_tokens)) if q_tokens else 0.0
        # Always score instructions/project_context slightly higher than random facts
        base = 0.25 if mem.category in {"instruction", "project_context"} else 0.05
        score = base + overlap
        if score >= 0.22:
            scored.append((round(score, 3), mem))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [
        {
            "id": m.id,
            "category": m.category,
            "content": m.content,
            "project_id": m.project_id,
            "score": sc,
        }
        for sc, m in scored[:limit]
    ]
