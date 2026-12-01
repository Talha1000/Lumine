"""
Backward-compatible facade delegating chat orchestration cleanly to AIOrchestrator.
Removes hardcoded agent swarm simulation, fake research citations, and artificial sleeps.
"""

from typing import AsyncGenerator, Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession

from app.runtime.orchestrator import orchestrator


class AIGateway:
    async def stream_orchestration(
        self,
        user_message: str,
        conversation_history: Optional[List[Dict[str, Any]]] = None,
        active_artifact: Optional[Dict[str, Any]] = None,
        db: Optional[AsyncSession] = None,
        user_id: Optional[str] = None,
        conversation_id: Optional[str] = None,
        project_id: Optional[str] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
        file_ids: Optional[List[str]] = None,
        model_mode: str = "auto",
        requested_model: Optional[str] = None,
        user_plan: str = "free",
        target_language: str = "en",
        staged_files: Optional[Dict[str, str]] = None,
    ) -> AsyncGenerator[Dict[str, Any], None]:
        async for ev in orchestrator.stream_turn(
            user_message=user_message,
            db=db,
            user_id=user_id,
            conversation_id=conversation_id,
            project_id=project_id,
            conversation_history=conversation_history,
            active_artifact=active_artifact,
            attachments=attachments,
            file_ids=file_ids,
            model_mode=model_mode,
            requested_model=requested_model,
            user_plan=user_plan,
            target_language=target_language,
            staged_files=staged_files,
        ):
            yield ev


ai_gateway = AIGateway()
