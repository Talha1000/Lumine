from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field

class MessageBase(BaseModel):
    role: str = Field(..., description="Role: user, assistant, system, tool")
    content: str = Field(default="", description="Markdown or text content")
    tool_calls: List[Dict[str, Any]] = Field(default_factory=list)
    suggested_followups: List[str] = Field(default_factory=list)
    attachments: List[Dict[str, Any]] = Field(default_factory=list)

class MessageCreate(MessageBase):
    pass

class MessageResponse(MessageBase):
    id: str
    conversation_id: str
    created_at: datetime

    class Config:
        from_attributes = True

class ConversationBase(BaseModel):
    title: str = "New Business Discussion"
    project_id: Optional[str] = None

class ConversationCreate(ConversationBase):
    initial_message: Optional[str] = None

class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    is_archived: Optional[bool] = None

class ConversationResponse(ConversationBase):
    id: str
    user_id: str
    is_archived: bool
    created_at: datetime
    updated_at: datetime
    messages: List[MessageResponse] = []

    class Config:
        from_attributes = True

class ConversationListItem(BaseModel):
    id: str
    title: str
    project_id: Optional[str] = None
    is_archived: bool
    last_message_preview: Optional[str] = None
    message_count: int = 0
    updated_at: datetime

    class Config:
        from_attributes = True

class ChatStreamRequest(BaseModel):
    conversation_id: Optional[str] = None
    project_id: Optional[str] = None
    message: Optional[str] = None
    prompt: Optional[str] = None
    attachments: List[Dict[str, Any]] = Field(default_factory=list)
    active_artifact_id: Optional[str] = None
    target_language: Optional[str] = "en"
