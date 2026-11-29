from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.user import User
from app.models.workspace import Workspace
from app.schemas.workspace import WorkspaceCreate, WorkspaceOut
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/workspaces", tags=["Workspaces"])

@router.get("", response_model=List[WorkspaceOut])
async def list_workspaces(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(select(Workspace).where(Workspace.owner_id == current_user.id))
    return res.scalars().all()

@router.post("", response_model=WorkspaceOut)
async def create_workspace(
    payload: WorkspaceCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    slug = f"{payload.name.lower().replace(' ', '-')}-{current_user.id[:6]}"
    ws = Workspace(
        name=payload.name,
        slug=slug,
        owner_id=current_user.id
    )
    db.add(ws)
    await db.commit()
    await db.refresh(ws)
    return ws
