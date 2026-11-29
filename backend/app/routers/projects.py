from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.models.user import User
from app.models.workspace import Workspace
from app.models.project import Project
from app.schemas.workspace import ProjectCreate, ProjectOut
from app.services.auth_service import get_current_user
from app.services.billing_service import get_or_create_user_subscription
from app.models.subscription import SubscriptionPlan

router = APIRouter(prefix="/projects", tags=["Projects"])

@router.get("", response_model=List[ProjectOut])
async def list_projects(
    workspace_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify user owns workspace
    ws_res = await db.execute(
        select(Workspace).where(Workspace.id == workspace_id, Workspace.owner_id == current_user.id)
    )
    if not ws_res.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Workspace not found or unauthorized.")

    res = await db.execute(
        select(Project)
        .where(Project.workspace_id == workspace_id)
        .options(selectinload(Project.documents), selectinload(Project.files))
        .order_by(Project.created_at.desc())
    )
    return res.scalars().all()

@router.post("", response_model=ProjectOut)
async def create_project(
    payload: ProjectCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify workspace ownership
    ws_res = await db.execute(
        select(Workspace).where(Workspace.id == payload.workspace_id, Workspace.owner_id == current_user.id)
    )
    if not ws_res.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Workspace not found.")

    # Check project quota against subscription
    sub = await get_or_create_user_subscription(current_user.id, db)
    plan_res = await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.id == sub.plan_id))
    plan = plan_res.scalar_one_or_none()

    count_res = await db.execute(
        select(Project)
        .join(Workspace)
        .where(Workspace.owner_id == current_user.id)
    )
    existing_count = len(count_res.scalars().all())
    if plan and existing_count >= plan.max_projects:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"You have reached your limit of {plan.max_projects} projects for the {plan.name} plan. Please upgrade to unlock more projects."
        )

    project = Project(
        workspace_id=payload.workspace_id,
        name=payload.name,
        description=payload.description or "",
        category=payload.category or "general"
    )
    db.add(project)
    await db.commit()
    await db.refresh(project)

    # Reload with empty documents/files relations
    res = await db.execute(
        select(Project)
        .where(Project.id == project.id)
        .options(selectinload(Project.documents), selectinload(Project.files))
    )
    return res.scalar_one()

@router.get("/{project_id}", response_model=ProjectOut)
async def get_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(
        select(Project)
        .join(Workspace)
        .where(Project.id == project_id, Workspace.owner_id == current_user.id)
        .options(selectinload(Project.documents), selectinload(Project.files))
    )
    project = res.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found or unauthorized.")
    return project

@router.delete("/{project_id}")
async def delete_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(
        select(Project)
        .join(Workspace)
        .where(Project.id == project_id, Workspace.owner_id == current_user.id)
    )
    project = res.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found or unauthorized.")
    
    await db.delete(project)
    await db.commit()
    return {"success": True, "message": "Project removed successfully."}
