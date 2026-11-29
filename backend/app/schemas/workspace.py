from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel

class WorkspaceCreate(BaseModel):
    name: str

class WorkspaceOut(BaseModel):
    id: str
    name: str
    slug: str
    owner_id: str
    created_at: datetime

    class Config:
        from_attributes = True

class ProjectCreate(BaseModel):
    workspace_id: str
    name: str
    description: Optional[str] = ""
    category: Optional[str] = "general"

class DocumentOut(BaseModel):
    id: str
    project_id: str
    title: str
    doc_type: str
    content_markdown: str
    structured_content: dict
    generation_language: str
    is_demo_output: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AssetFileOut(BaseModel):
    id: str
    project_id: str
    file_name: str
    file_type: str
    file_size: int
    mime_type: str
    created_at: datetime

    class Config:
        from_attributes = True

class ProjectOut(BaseModel):
    id: str
    workspace_id: str
    name: str
    description: str
    category: str
    meta_data: dict
    created_at: datetime
    updated_at: datetime
    documents: List[DocumentOut] = []
    files: List[AssetFileOut] = []

    class Config:
        from_attributes = True
