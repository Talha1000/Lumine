"""
Runtime Status, Model Catalog, Routing Preview, and Telemetry Inspection Endpoints.
"""

from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func

from app.config import settings
from app.database import get_db
from app.models.user import User
from app.models.telemetry import TelemetryEvent
from app.runtime.model_registry import model_registry
from app.runtime.router import model_router
from app.services.auth_service import get_current_user, get_current_user_optional

router = APIRouter(prefix="/runtime", tags=["AI Runtime & Routing"])


class RoutePreviewRequest(BaseModel):
    prompt: str
    mode: str = "auto"
    requested_model: Optional[str] = None
    attachments: List[Dict[str, Any]] = []
    history_tokens: int = 0


@router.get("/status")
async def get_runtime_status():
    providers = model_registry.get_provider_status()
    configured_models = model_registry.list_configured_models()
    search_providers = {
        "tavily": bool(settings.TAVILY_API_KEY.strip()),
        "serper": bool(settings.SERPER_API_KEY.strip()),
        "brave": bool(settings.BRAVE_API_KEY.strip()),
        "public_web_fallback": True,
    }
    return {
        "any_llm_configured": len(configured_models) > 0,
        "configured_model_count": len(configured_models),
        "providers": providers,
        "search_providers": search_providers,
        "code_sandbox": {
            "enabled": True,
            "runtime": "isolated_python_subprocess",
            "timeout_seconds": settings.CODE_SANDBOX_TIMEOUT_SECONDS,
        },
        "database_dialect": "postgresql" if "postgresql" in settings.DATABASE_URL else "sqlite",
    }


@router.get("/models")
async def list_runtime_models():
    models = model_registry.list_models()
    return {
        "any_configured": model_registry.any_provider_configured(),
        "models": [
            m.to_dict(is_configured=model_registry.is_provider_configured(m.provider))
            for m in models
        ],
    }


@router.post("/route")
async def preview_route(
    payload: RoutePreviewRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    user_plan = "free"
    if current_user:
        from app.services.billing_service import get_or_create_user_subscription
        sub = await get_or_create_user_subscription(current_user.id, db)
        user_plan = sub.plan_id
    decision = model_router.select_model(
        prompt=payload.prompt,
        mode=payload.mode,
        requested_model=payload.requested_model,
        attachments=payload.attachments,
        history_tokens=payload.history_tokens,
        user_plan=user_plan,
    )
    return decision.to_dict()


@router.get("/telemetry")
async def get_user_telemetry(
    limit: int = 25,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    q = (
        select(TelemetryEvent)
        .where(TelemetryEvent.user_id == current_user.id)
        .order_by(desc(TelemetryEvent.created_at))
        .limit(min(limit, 100))
    )
    res = await db.execute(q)
    events = res.scalars().all()

    agg_q = select(
        func.count(TelemetryEvent.id),
        func.coalesce(func.sum(TelemetryEvent.input_tokens), 0),
        func.coalesce(func.sum(TelemetryEvent.output_tokens), 0),
        func.coalesce(func.sum(TelemetryEvent.estimated_cost_usd), 0.0),
    ).where(TelemetryEvent.user_id == current_user.id)
    agg = (await db.execute(agg_q)).one()

    return {
        "summary": {
            "total_events": int(agg[0]),
            "total_input_tokens": int(agg[1]),
            "total_output_tokens": int(agg[2]),
            "total_estimated_cost_usd": round(float(agg[3]), 6),
        },
        "events": [
            {
                "id": e.id,
                "event_type": e.event_type,
                "provider": e.provider,
                "model_id": e.model_id,
                "task_category": e.task_category,
                "input_tokens": e.input_tokens,
                "output_tokens": e.output_tokens,
                "estimated_cost_usd": e.estimated_cost_usd,
                "latency_ms": e.latency_ms,
                "success": e.success,
                "error_message": e.error_message,
                "created_at": e.created_at.isoformat(),
            }
            for e in events
        ],
    }
