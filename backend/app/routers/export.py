import os
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models.document import AssetFile
from app.models.knowledge import AuditLog
from app.models.project import Project
from app.models.user import User
from app.models.workspace import Workspace
from app.services.auth_service import get_current_user_optional
from app.services.billing_service import check_user_entitlement
from app.services.export_service import (
    generate_docx_file,
    generate_pptx_file,
    generate_xlsx_file,
    generate_pdf_file,
    validate_exported_file,
)

router = APIRouter(prefix="/export", tags=["File Export & Generation"])


async def _verify_project_owner(project_id: Optional[str], user: Optional[User], db: AsyncSession) -> bool:
    if not project_id or not user:
        return False
    res = await db.execute(
        select(Project).join(Workspace).where(Project.id == project_id, Workspace.owner_id == user.id)
    )
    if not res.scalar_one_or_none():
        raise HTTPException(status_code=403, detail="Unauthorized project target for export.")
    return True


class ExportDocxRequest(BaseModel):
    project_id: Optional[str] = None
    title: str
    sections: List[Dict[str, Any]]
    disclaimer: Optional[str] = ""


class ExportPptxRequest(BaseModel):
    project_id: Optional[str] = None
    topic: str
    slides: List[Dict[str, Any]]
    deck_type: Optional[str] = "pitch_deck"


class ExportXlsxRequest(BaseModel):
    project_id: Optional[str] = None
    title: str
    sheets: List[Dict[str, Any]]


class ExportPdfRequest(BaseModel):
    project_id: Optional[str] = None
    title: str
    sections: List[Dict[str, Any]]
    disclaimer: Optional[str] = ""


class ExportResponse(BaseModel):
    download_url: str
    file_name: str
    format: str
    validated: bool = True


@router.post("/docx", response_model=ExportResponse)
async def export_docx(
    payload: ExportDocxRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    if current_user:
        await check_user_entitlement(current_user.id, action_type="export", export_format="docx", db=db)
    await _verify_project_owner(payload.project_id, current_user, db)

    filename = generate_docx_file(payload.title, payload.sections, payload.disclaimer or "")
    validation = validate_exported_file(filename, "docx")

    if current_user and payload.project_id:
        filepath = os.path.join(settings.EXPORT_DIR, filename)
        db.add(
            AssetFile(
                project_id=payload.project_id,
                file_name=filename,
                file_type="docx",
                file_size=validation["size"],
                file_path=filepath,
                mime_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        )
    if current_user:
        db.add(AuditLog(user_id=current_user.id, action="export.docx", resource_type="export", resource_id=filename))
    await db.commit()

    return ExportResponse(download_url=f"/api/v1/export/download/{filename}", file_name=filename, format="docx", validated=validation["valid"])


@router.post("/pptx", response_model=ExportResponse)
async def export_pptx(
    payload: ExportPptxRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    if current_user:
        await check_user_entitlement(current_user.id, action_type="export", export_format="pptx", db=db)
    await _verify_project_owner(payload.project_id, current_user, db)

    filename = generate_pptx_file(payload.topic, payload.slides, payload.deck_type or "pitch_deck")
    validation = validate_exported_file(filename, "pptx")

    if current_user and payload.project_id:
        filepath = os.path.join(settings.EXPORT_DIR, filename)
        db.add(
            AssetFile(
                project_id=payload.project_id,
                file_name=filename,
                file_type="pptx",
                file_size=validation["size"],
                file_path=filepath,
                mime_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
            )
        )
    if current_user:
        db.add(AuditLog(user_id=current_user.id, action="export.pptx", resource_type="export", resource_id=filename))
    await db.commit()

    return ExportResponse(download_url=f"/api/v1/export/download/{filename}", file_name=filename, format="pptx", validated=validation["valid"])


@router.post("/xlsx", response_model=ExportResponse)
async def export_xlsx(
    payload: ExportXlsxRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    if current_user:
        await check_user_entitlement(current_user.id, action_type="export", export_format="xlsx", db=db)
    await _verify_project_owner(payload.project_id, current_user, db)

    filename = generate_xlsx_file(payload.title, payload.sheets)
    validation = validate_exported_file(filename, "xlsx")

    if current_user and payload.project_id:
        filepath = os.path.join(settings.EXPORT_DIR, filename)
        db.add(
            AssetFile(
                project_id=payload.project_id,
                file_name=filename,
                file_type="xlsx",
                file_size=validation["size"],
                file_path=filepath,
                mime_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
        )
    if current_user:
        db.add(AuditLog(user_id=current_user.id, action="export.xlsx", resource_type="export", resource_id=filename))
    await db.commit()

    return ExportResponse(download_url=f"/api/v1/export/download/{filename}", file_name=filename, format="xlsx", validated=validation["valid"])


@router.post("/pdf", response_model=ExportResponse)
async def export_pdf(
    payload: ExportPdfRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    if current_user:
        await check_user_entitlement(current_user.id, action_type="export", export_format="pdf", db=db)
    await _verify_project_owner(payload.project_id, current_user, db)

    filename = generate_pdf_file(payload.title, payload.sections, payload.disclaimer or "")
    validation = validate_exported_file(filename, "pdf")

    if current_user and payload.project_id:
        filepath = os.path.join(settings.EXPORT_DIR, filename)
        db.add(
            AssetFile(
                project_id=payload.project_id,
                file_name=filename,
                file_type="pdf",
                file_size=validation["size"],
                file_path=filepath,
                mime_type="application/pdf",
            )
        )
    if current_user:
        db.add(AuditLog(user_id=current_user.id, action="export.pdf", resource_type="export", resource_id=filename))
    await db.commit()

    return ExportResponse(download_url=f"/api/v1/export/download/{filename}", file_name=filename, format="pdf", validated=validation["valid"])


@router.get("/download/{filename}")
async def download_file(filename: str):
    safe_filename = os.path.basename(filename)
    if not safe_filename.startswith("Lumine_"):
        raise HTTPException(status_code=403, detail="Forbidden file reference.")
    filepath = os.path.join(settings.EXPORT_DIR, safe_filename)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Requested file was not found or has expired.")

    return FileResponse(path=filepath, filename=safe_filename, media_type="application/octet-stream")
