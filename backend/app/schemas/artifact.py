from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field

class ArtifactVersionResponse(BaseModel):
    id: str
    version_number: int
    title: str
    structured_content: Dict[str, Any]
    content_markdown: str
    change_summary: str
    created_at: datetime

    class Config:
        from_attributes = True

class ArtifactBase(BaseModel):
    title: str
    artifact_type: str = Field(..., description="document, presentation, spreadsheet, diagram, chart, research")
    project_id: Optional[str] = None
    conversation_id: Optional[str] = None
    structured_content: Dict[str, Any] = Field(default_factory=dict)
    content_markdown: str = ""
    source_references: List[Dict[str, Any]] = Field(default_factory=list)
    meta_info: Dict[str, Any] = Field(default_factory=dict)

class ArtifactCreate(ArtifactBase):
    pass

class ArtifactUpdate(BaseModel):
    title: Optional[str] = None
    structured_content: Optional[Dict[str, Any]] = None
    content_markdown: Optional[str] = None
    change_summary: Optional[str] = "Manual user edit"

class ArtifactResponse(ArtifactBase):
    id: str
    user_id: Optional[str] = None
    version: int
    created_at: datetime
    updated_at: datetime
    versions: List[ArtifactVersionResponse] = []

    class Config:
        from_attributes = True

class ArtifactListItem(BaseModel):
    id: str
    title: str
    artifact_type: str
    version: int
    project_id: Optional[str] = None
    conversation_id: Optional[str] = None
    updated_at: datetime

    class Config:
        from_attributes = True
