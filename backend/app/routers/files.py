"""
File Intelligence, Multimodal Upload, Hybrid Retrieval & Transcription Endpoints.
Enforces strict user_id & project_id tenant isolation and plan file-size limits.
"""

import os
from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models.knowledge import KnowledgeFile, AuditLog
from app.models.project import Project
from app.models.workspace import Workspace
from app.models.subscription import SubscriptionPlan
from app.models.user import User
from app.services.audio_service import text_to_speech, transcribe_audio_file
from app.services.auth_service import get_current_user
from app.services.billing_service import get_or_create_user_subscription
from app.services.file_intelligence import hybrid_search_files, ingest_uploaded_file
from app.runtime.credentials import bind_request_credentials

router = APIRouter(
    prefix="/files",
    tags=["File Intelligence & Multimodality"],
    dependencies=[Depends(bind_request_credentials)],
)


class FileSearchRequest(BaseModel):
    query: str
    project_id: Optional[str] = None
    file_ids: Optional[List[str]] = None
    top_k: int = 5


class TTSRequest(BaseModel):
    text: str
    voice: str = "alloy"


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    project_id: Optional[str] = Form(default=None),
    conversation_id: Optional[str] = Form(default=None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    raw_bytes = await file.read()
    sub = await get_or_create_user_subscription(current_user.id, db)
    plan_res = await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.id == sub.plan_id))
    plan = plan_res.scalar_one_or_none()
    max_mb = plan.max_file_size_mb if plan else 5

    if len(raw_bytes) > max_mb * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds {max_mb} MB limit for your {plan.name if plan else 'Free'} plan.",
        )

    if len(raw_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if project_id:
        p_res = await db.execute(
            select(Project)
            .join(Workspace)
            .where(Project.id == project_id, Workspace.owner_id == current_user.id)
        )
        if not p_res.scalar_one_or_none():
            raise HTTPException(status_code=403, detail="Unauthorized project target.")

    kfile = await ingest_uploaded_file(
        db=db,
        user_id=current_user.id,
        file_name=file.filename or "upload.bin",
        mime_type=file.content_type or "application/octet-stream",
        file_bytes=raw_bytes,
        project_id=project_id,
        conversation_id=conversation_id,
    )

    db.add(
        AuditLog(
            user_id=current_user.id,
            action="file.upload",
            resource_type="knowledge_file",
            resource_id=kfile.id,
            details={"file_name": kfile.file_name, "file_type": kfile.file_type, "size": kfile.file_size},
        )
    )
    await db.commit()

    return {
        "id": kfile.id,
        "file_name": kfile.file_name,
        "file_type": kfile.file_type,
        "mime_type": kfile.mime_type,
        "file_size": kfile.file_size,
        "status": kfile.status,
        "extracted_summary": kfile.extracted_summary,
        "created_at": kfile.created_at.isoformat(),
    }


@router.get("")
async def list_files(
    project_id: Optional[str] = None,
    conversation_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    q = select(KnowledgeFile).where(KnowledgeFile.user_id == current_user.id)
    if project_id:
        q = q.where(KnowledgeFile.project_id == project_id)
    if conversation_id:
        q = q.where(KnowledgeFile.conversation_id == conversation_id)
    q = q.order_by(desc(KnowledgeFile.created_at))

    res = await db.execute(q)
    files = res.scalars().all()
    return [
        {
            "id": f.id,
            "file_name": f.file_name,
            "file_type": f.file_type,
            "mime_type": f.mime_type,
            "file_size": f.file_size,
            "status": f.status,
            "extracted_summary": f.extracted_summary,
            "project_id": f.project_id,
            "conversation_id": f.conversation_id,
            "created_at": f.created_at.isoformat(),
        }
        for f in files
    ]


@router.post("/search")
async def search_user_files(
    payload: FileSearchRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    hits = await hybrid_search_files(
        db=db,
        user_id=current_user.id,
        query=payload.query,
        project_id=payload.project_id,
        file_ids=payload.file_ids,
        top_k=min(payload.top_k, 12),
    )
    return {"query": payload.query, "hits": hits}


@router.post("/{file_id}/transcribe")
async def transcribe_uploaded_audio(
    file_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(KnowledgeFile).where(KnowledgeFile.id == file_id, KnowledgeFile.user_id == current_user.id)
    )
    kfile = res.scalar_one_or_none()
    if not kfile:
        raise HTTPException(status_code=404, detail="File not found or unauthorized.")
    if kfile.file_type != "audio":
        raise HTTPException(status_code=400, detail="Selected file is not an audio recording.")

    result = await transcribe_audio_file(kfile.storage_path, kfile.mime_type)
    if result.get("success") and result.get("transcript"):
        kfile.extracted_summary = f"Transcript ({result['model']}): {result['transcript'][:400]}"
        await db.commit()
    return result


@router.delete("/{file_id}")
async def delete_file(
    file_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(KnowledgeFile).where(KnowledgeFile.id == file_id, KnowledgeFile.user_id == current_user.id)
    )
    kfile = res.scalar_one_or_none()
    if not kfile:
        raise HTTPException(status_code=404, detail="File not found or unauthorized.")
    if kfile.storage_path and os.path.exists(kfile.storage_path):
        try:
            os.remove(kfile.storage_path)
        except OSError:
            pass
    await db.delete(kfile)
    await db.commit()
    return {"success": True, "message": "File removed."}


@router.get("/sandbox/{filename}")
async def download_sandbox_artifact(filename: str):
    safe = os.path.basename(filename)
    path = os.path.join(settings.SANDBOX_DIR, safe)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Sandbox artifact not found.")
    return FileResponse(path=path, filename=safe)


@router.post("/tts")
async def synthesize_speech(
    payload: TTSRequest,
    current_user: User = Depends(get_current_user),
):
    return await text_to_speech(payload.text, voice=payload.voice)
