"""
Direct Tool Execution Endpoints (Sandboxed Python, Live Web Research, Fetch, Image Generation).
"""

from typing import Dict, List, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.knowledge import KnowledgeFile
from app.models.user import User
from app.services.auth_service import get_current_user_optional
from app.services.image_service import generate_image
from app.tools.code_sandbox import execute_python_sandbox
from app.tools.web_research import fetch_and_extract_url, search_web
from app.runtime.credentials import bind_request_credentials

router = APIRouter(
    prefix="/tools",
    tags=["Execution & Research Tools"],
    dependencies=[Depends(bind_request_credentials)],
)


class PythonRunRequest(BaseModel):
    code: str
    file_ids: List[str] = []


class WebSearchRequest(BaseModel):
    query: str
    max_results: int = 5


class FetchUrlRequest(BaseModel):
    url: str


class ImageGenRequest(BaseModel):
    prompt: str
    size: str = "1024x1024"


@router.post("/python")
async def run_python_code(
    payload: PythonRunRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    staged: Dict[str, str] = {}
    if current_user and payload.file_ids:
        res = await db.execute(
            select(KnowledgeFile).where(
                KnowledgeFile.user_id == current_user.id,
                KnowledgeFile.id.in_(payload.file_ids),
            )
        )
        for kf in res.scalars().all():
            staged[kf.file_name] = kf.storage_path

    result = execute_python_sandbox(code=payload.code, input_files=staged)
    return result.to_dict()


@router.post("/research")
async def run_web_search(payload: WebSearchRequest):
    return await search_web(query=payload.query, max_results=min(max(payload.max_results, 1), 8))


@router.post("/fetch")
async def fetch_webpage(payload: FetchUrlRequest):
    return await fetch_and_extract_url(payload.url)


@router.post("/image")
async def create_image(payload: ImageGenRequest):
    return await generate_image(prompt=payload.prompt, size=payload.size)
