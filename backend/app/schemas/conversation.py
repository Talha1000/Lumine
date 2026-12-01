from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field


class MessageBase(BaseModel):
    role: str = Field(..., description="Role: user, assistant, system, tool")
    content: str = Field(default="", description="Markdown or text content")
    tool_calls: List[Dict[str, Any]] = Field(default_factory=list)
    suggested_followups: List[str] = Field(default_factory=list)
    attachments: List[Dict[str, Any]] = Field(default_factory=list)
    citations: List[Dict[str, Any]] = Field(default_factory=list)
    model_id: Optional[str] = None
    provider: Optional[str] = None
    input_tokens: int = 0
    output_tokens: int = 0
    latency_ms: float = 0.0
    is_edited: bool = False


class MessageCreate(MessageBase):
    pass


class MessageResponse(MessageBase):
    id: str
    conversation_id: str
    created_at: datetime

    class Config:
        from_attributes = True


class ConversationBase(BaseModel):
    title: str = "New Conversation"
    project_id: Optional[str] = None


class ConversationCreate(ConversationBase):
    initial_message: Optional[str] = None


class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    is_archived: Optional[bool] = None
    is_pinned: Optional[bool] = None


class ConversationBranchRequest(BaseModel):
    up_to_message_id: Optional[str] = None
    title: Optional[str] = None


class ConversationResponse(ConversationBase):
    id: str
    user_id: str
    is_archived: bool
    is_pinned: bool = False
    summary_text: str = ""
    parent_conversation_id: Optional[str] = None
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
    is_pinned: bool = False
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
    file_ids: List[str] = Field(default_factory=list)
    history: List[Dict[str, Any]] = Field(default_factory=list)
    active_artifact_id: Optional[str] = None
    target_language: Optional[str] = "en"
    model_mode: str = "auto"  # "auto" | "manual"
    requested_model: Optional[str] = None
    truncate_after_message_id: Optional[str] = None  # used when editing/resubmitting or regenerating
