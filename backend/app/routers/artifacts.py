from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models.user import User
from app.models.artifact import Artifact, ArtifactVersion
from app.schemas.artifact import (
    ArtifactResponse, ArtifactListItem, ArtifactCreate, ArtifactUpdate, ArtifactVersionResponse
)
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/artifacts", tags=["Artifacts"])

@router.get("", response_model=List[ArtifactListItem])
async def list_artifacts(
    project_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = select(Artifact).where(Artifact.user_id == current_user.id)
    if project_id:
        query = query.where(Artifact.project_id == project_id)
    query = query.order_by(desc(Artifact.updated_at))

    res = await db.execute(query)
    artifacts = res.scalars().all()
    return artifacts

@router.post("", response_model=ArtifactResponse)
async def create_artifact(
    payload: ArtifactCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    art = Artifact(
        user_id=current_user.id,
        project_id=payload.project_id,
        conversation_id=payload.conversation_id,
        artifact_type=payload.artifact_type,
        title=payload.title,
        version=1,
        structured_content=payload.structured_content,
        content_markdown=payload.content_markdown,
        source_references=payload.source_references,
        meta_info=payload.meta_info,
    )
    db.add(art)
    await db.commit()
    await db.refresh(art)

    # Save initial version
    initial_v = ArtifactVersion(
        artifact_id=art.id,
        version_number=1,
        title=art.title,
        structured_content=art.structured_content,
        content_markdown=art.content_markdown,
        change_summary="Initial creation"
    )
    db.add(initial_v)
    await db.commit()
    await db.refresh(art)

    return art

@router.get("/{artifact_id}", response_model=ArtifactResponse)
async def get_artifact(
    artifact_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = select(Artifact).where(Artifact.id == artifact_id, Artifact.user_id == current_user.id)
    res = await db.execute(query)
    art = res.scalar_one_or_none()
    if not art:
        raise HTTPException(status_code=404, detail="Artifact not found")
    return art

@router.get("/{artifact_id}/versions", response_model=List[ArtifactVersionResponse])
async def list_artifact_versions(
    artifact_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify user owns the artifact
    art_q = select(Artifact).where(Artifact.id == artifact_id, Artifact.user_id == current_user.id)
    art_res = await db.execute(art_q)
    art = art_res.scalar_one_or_none()
    if not art:
        raise HTTPException(status_code=404, detail="Artifact not found")

    v_query = select(ArtifactVersion).where(ArtifactVersion.artifact_id == artifact_id).order_by(desc(ArtifactVersion.version_number))
    res = await db.execute(v_query)
    versions = res.scalars().all()
    return versions

@router.put("/{artifact_id}", response_model=ArtifactResponse)
async def update_artifact(
    artifact_id: str,
    payload: ArtifactUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = select(Artifact).where(Artifact.id == artifact_id, Artifact.user_id == current_user.id)
    res = await db.execute(query)
    art = res.scalar_one_or_none()
    if not art:
        raise HTTPException(status_code=404, detail="Artifact not found")

    if payload.title is not None:
        art.title = payload.title
    if payload.structured_content is not None:
        art.structured_content = payload.structured_content
    if payload.content_markdown is not None:
        art.content_markdown = payload.content_markdown

    art.version += 1
    db.add(art)
    await db.commit()
    await db.refresh(art)

    # Save new version record
    v = ArtifactVersion(
        artifact_id=art.id,
        version_number=art.version,
        title=art.title,
        structured_content=art.structured_content,
        content_markdown=art.content_markdown,
        change_summary=payload.change_summary or f"Version {art.version} update"
    )
    db.add(v)
    await db.commit()
    await db.refresh(art)

    return art

@router.post("/{artifact_id}/revert/{version_number}", response_model=ArtifactResponse)
async def revert_artifact_version(
    artifact_id: str,
    version_number: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = select(Artifact).where(Artifact.id == artifact_id, Artifact.user_id == current_user.id)
    res = await db.execute(query)
    art = res.scalar_one_or_none()
    if not art:
        raise HTTPException(status_code=404, detail="Artifact not found")

    v_query = select(ArtifactVersion).where(
        ArtifactVersion.artifact_id == artifact_id,
        ArtifactVersion.version_number == version_number
    )
    v_res = await db.execute(v_query)
    target_v = v_res.scalar_one_or_none()
    if not target_v:
        raise HTTPException(status_code=404, detail=f"Version {version_number} not found")

    art.title = target_v.title
    art.structured_content = target_v.structured_content
    art.content_markdown = target_v.content_markdown
    art.version += 1
    db.add(art)
    await db.commit()
    await db.refresh(art)

    new_v = ArtifactVersion(
        artifact_id=art.id,
        version_number=art.version,
        title=art.title,
        structured_content=art.structured_content,
        content_markdown=art.content_markdown,
        change_summary=f"Reverted to version {version_number}"
    )
    db.add(new_v)
    await db.commit()
    await db.refresh(art)

    return art

@router.delete("/{artifact_id}")
async def delete_artifact(
    artifact_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = select(Artifact).where(Artifact.id == artifact_id, Artifact.user_id == current_user.id)
    res = await db.execute(query)
    art = res.scalar_one_or_none()
    if not art:
        raise HTTPException(status_code=404, detail="Artifact not found")
    await db.delete(art)
    await db.commit()
    return {"message": "Artifact deleted successfully"}
