import os
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from app.config import settings
from app.database import get_db
from app.models.user import User
from app.models.document import AssetFile
from app.services.auth_service import get_current_user_optional
from app.services.billing_service import check_user_entitlement
from app.services.export_service import (
    generate_docx_file,
    generate_pptx_file,
    generate_xlsx_file,
    generate_pdf_file
)

router = APIRouter(prefix="/export", tags=["File Export & Generation"])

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

@router.post("/docx", response_model=ExportResponse)
async def export_docx(
    payload: ExportDocxRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    if current_user:
        await check_user_entitlement(current_user.id, action_type="export", export_format="docx", db=db)

    filename = generate_docx_file(payload.title, payload.sections, payload.disclaimer or "")
    
    if current_user and payload.project_id:
        filepath = os.path.join(settings.EXPORT_DIR, filename)
        filesize = os.path.getsize(filepath) if os.path.exists(filepath) else 0
        asset = AssetFile(
            project_id=payload.project_id,
            file_name=filename,
            file_type="docx",
            file_size=filesize,
            file_path=filepath,
            mime_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )
        db.add(asset)
        await db.commit()

    return ExportResponse(
        download_url=f"/api/v1/export/download/{filename}",
        file_name=filename,
        format="docx"
    )

@router.post("/pptx", response_model=ExportResponse)
async def export_pptx(
    payload: ExportPptxRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    if current_user:
        await check_user_entitlement(current_user.id, action_type="export", export_format="pptx", db=db)

    filename = generate_pptx_file(payload.topic, payload.slides, payload.deck_type or "pitch_deck")
    
    if current_user and payload.project_id:
        filepath = os.path.join(settings.EXPORT_DIR, filename)
        filesize = os.path.getsize(filepath) if os.path.exists(filepath) else 0
        asset = AssetFile(
            project_id=payload.project_id,
            file_name=filename,
            file_type="pptx",
            file_size=filesize,
            file_path=filepath,
            mime_type="application/vnd.openxmlformats-officedocument.presentationml.presentation"
        )
        db.add(asset)
        await db.commit()

    return ExportResponse(
        download_url=f"/api/v1/export/download/{filename}",
        file_name=filename,
        format="pptx"
    )

@router.post("/xlsx", response_model=ExportResponse)
async def export_xlsx(
    payload: ExportXlsxRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    if current_user:
        await check_user_entitlement(current_user.id, action_type="export", export_format="xlsx", db=db)

    filename = generate_xlsx_file(payload.title, payload.sheets)
    
    if current_user and payload.project_id:
        filepath = os.path.join(settings.EXPORT_DIR, filename)
        filesize = os.path.getsize(filepath) if os.path.exists(filepath) else 0
        asset = AssetFile(
            project_id=payload.project_id,
            file_name=filename,
            file_type="xlsx",
            file_size=filesize,
            file_path=filepath,
            mime_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
        db.add(asset)
        await db.commit()

    return ExportResponse(
        download_url=f"/api/v1/export/download/{filename}",
        file_name=filename,
        format="xlsx"
    )

@router.post("/pdf", response_model=ExportResponse)
async def export_pdf(
    payload: ExportPdfRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    if current_user:
        await check_user_entitlement(current_user.id, action_type="export", export_format="pdf", db=db)

    filename = generate_pdf_file(payload.title, payload.sections, payload.disclaimer or "")
    
    if current_user and payload.project_id:
        filepath = os.path.join(settings.EXPORT_DIR, filename)
        filesize = os.path.getsize(filepath) if os.path.exists(filepath) else 0
        asset = AssetFile(
            project_id=payload.project_id,
            file_name=filename,
            file_type="pdf",
            file_size=filesize,
            file_path=filepath,
            mime_type="application/pdf"
        )
        db.add(asset)
        await db.commit()

    return ExportResponse(
        download_url=f"/api/v1/export/download/{filename}",
        file_name=filename,
        format="pdf"
    )

@router.get("/download/{filename}")
async def download_file(filename: str):
    # Prevent directory traversal attacks
    safe_filename = os.path.basename(filename)
    filepath = os.path.join(settings.EXPORT_DIR, safe_filename)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Requested file was not found or has expired.")

    return FileResponse(
        path=filepath,
        filename=safe_filename,
        media_type="application/octet-stream"
    )
