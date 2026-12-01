"""
Runtime Status, Model Catalog, Routing Preview, and Telemetry Inspection Endpoints.
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func

from app.config import settings
from app.database import get_db
from app.models.user import User
from app.models.telemetry import TelemetryEvent
from app.models.knowledge import UserProviderCredential, AuditLog
from app.runtime.model_registry import model_registry
from app.runtime.router import model_router
from app.runtime.diagnostics import provider_diagnostics, sanitize_diagnostic_message
from app.runtime.credentials import (
    resolve_credentials_for_request,
    set_effective_credentials,
    reset_effective_credentials,
    get_effective_credentials,
    bind_request_credentials,
)
from app.services.auth_service import get_current_user, get_current_user_optional
from app.services.crypto_service import encrypt_secret, decrypt_secret, mask_secret

router = APIRouter(prefix="/runtime", tags=["AI Runtime & Routing"])

ALLOWED_CREDENTIAL_PROVIDERS = {
    "google",
    "openai",
    "anthropic",
    "xai",
    "compatible",
    "tavily",
    "serper",
    "brave",
}


class RoutePreviewRequest(BaseModel):
    prompt: str
    mode: str = "auto"
    requested_model: Optional[str] = None
    attachments: List[Dict[str, Any]] = []
    history_tokens: int = 0


class CredentialTestRequest(BaseModel):
    provider: str
    api_key: str = ""
    base_url: str = ""
    model_name: str = ""


class CredentialSaveRequest(BaseModel):
    provider: str
    api_key: str = ""
    base_url: str = ""
    model_name: str = ""
    verify_before_save: bool = False


async def _verify_provider_connection(
    provider: str,
    api_key: str,
    base_url: str = "",
) -> Dict[str, Any]:
    prov = provider.strip().lower()
    if prov not in ALLOWED_CREDENTIAL_PROVIDERS:
        raise HTTPException(status_code=400, detail=f"Unsupported provider: {provider}")

    clean_key = api_key.strip()
    clean_url = base_url.strip().rstrip("/")

    if prov == "compatible":
        if not (clean_url.startswith("http://") or clean_url.startswith("https://")):
            return {
                "valid": False,
                "provider": prov,
                "status_code": None,
                "message": "Compatible base URL must start with http:// or https://.",
                "detected_models": [],
            }
    elif not clean_key:
        return {
            "valid": False,
            "provider": prov,
            "status_code": None,
            "message": "API key is empty.",
            "detected_models": [],
        }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            if prov == "google":
                res = await client.get(f"{settings.GEMINI_BASE_URL.rstrip('/')}/models?key={clean_key}")
            elif prov == "openai":
                res = await client.get(
                    f"{settings.OPENAI_BASE_URL.rstrip('/')}/models",
                    headers={"Authorization": f"Bearer {clean_key}"},
                )
            elif prov == "xai":
                res = await client.get(
                    f"{settings.XAI_BASE_URL.rstrip('/')}/models",
                    headers={"Authorization": f"Bearer {clean_key}"},
                )
            elif prov == "anthropic":
                res = await client.get(
                    f"{settings.ANTHROPIC_BASE_URL.rstrip('/')}/models",
                    headers={
                        "x-api-key": clean_key,
                        "anthropic-version": "2023-06-01",
                    },
                )
            elif prov == "compatible":
                headers = {"Authorization": f"Bearer {clean_key}"} if clean_key else {}
                res = await client.get(f"{clean_url}/models", headers=headers)
            elif prov == "tavily":
                res = await client.post(
                    "https://api.tavily.com/search",
                    json={"api_key": clean_key, "query": "lumine check", "max_results": 1},
                )
            elif prov == "serper":
                res = await client.post(
                    "https://google.serper.dev/search",
                    headers={"X-API-KEY": clean_key, "Content-Type": "application/json"},
                    json={"q": "lumine check", "num": 1},
                )
            else:  # brave
                res = await client.get(
                    "https://api.search.brave.com/res/v1/web/search",
                    headers={"Accept": "application/json", "X-Subscription-Token": clean_key},
                    params={"q": "lumine check", "count": 1},
                )

        if 200 <= res.status_code < 300:
            detected: List[str] = []
            try:
                body = res.json()
                if prov == "google":
                    detected = [
                        str(m.get("name", "")).replace("models/", "")
                        for m in body.get("models", [])[:12]
                        if isinstance(m, dict) and m.get("name")
                    ]
                elif prov in {"openai", "xai", "anthropic", "compatible"}:
                    items = body.get("data") or body.get("models") or []
                    detected = [
                        str(m.get("id") or m.get("name"))
                        for m in items[:12]
                        if isinstance(m, dict) and (m.get("id") or m.get("name"))
                    ]
            except Exception:
                detected = []
            msg = f"Verified ({prov})"
            if detected:
                msg = f"Verified — {len(detected)} model(s) detected"
            elif prov == "compatible":
                msg = "Endpoint reachable (no models listed yet — run `ollama pull <model>` if empty)"
            return {
                "valid": True,
                "provider": prov,
                "status_code": res.status_code,
                "message": msg,
                "detected_models": detected,
            }

        detail = res.text[:220]
        try:
            err_json = res.json()
            if isinstance(err_json.get("error"), dict):
                detail = err_json["error"].get("message") or detail
            elif err_json.get("message"):
                detail = str(err_json["message"])
            elif err_json.get("detail"):
                detail = str(err_json["detail"])
        except Exception:
            pass
        return {
            "valid": False,
            "provider": prov,
            "status_code": res.status_code,
            "message": sanitize_diagnostic_message(f"HTTP {res.status_code}: {detail[:200]}"),
            "detected_models": [],
        }
    except Exception as exc:
        return {
            "valid": False,
            "provider": prov,
            "status_code": None,
            "message": sanitize_diagnostic_message(f"Connection failed: {exc}"),
            "detected_models": [],
        }


async def build_provider_diagnostics(creds, probe: bool = False) -> Dict[str, Any]:
    """Builds non-secret administrator health and diagnostics report across all providers."""
    tracked = provider_diagnostics.snapshot()
    all_models = model_registry.list_models()
    providers_out: Dict[str, Dict[str, Any]] = {}

    cred_lookup = {
        "google": (creds.gemini_api_key.strip(), ""),
        "openai": (creds.openai_api_key.strip(), ""),
        "anthropic": (creds.anthropic_api_key.strip(), ""),
        "xai": (creds.xai_api_key.strip(), ""),
        "compatible": (creds.compatible_api_key.strip(), creds.compatible_base_url.strip()),
    }

    for prov in ("google", "openai", "anthropic", "xai", "compatible"):
        configured = model_registry.is_provider_configured(prov)
        prov_models = [m.id for m in all_models if m.provider == prov]
        detected_models: List[str] = []

        if probe:
            key_val, url_val = cred_lookup[prov]
            if not configured:
                provider_diagnostics.record_probe(prov, False, False, None, "Not configured")
            else:
                probe_res = await _verify_provider_connection(prov, key_val, url_val)
                provider_diagnostics.record_probe(
                    prov,
                    True,
                    bool(probe_res.get("valid")),
                    probe_res.get("status_code"),
                    str(probe_res.get("message", "")),
                )
                detected_models = list(probe_res.get("detected_models") or [])

        rec = provider_diagnostics.snapshot()[prov]
        connectivity = "unconfigured" if not configured else rec["connectivity"]
        providers_out[prov] = {
            "configured": configured,
            "connectivity": connectivity,
            "available_models": detected_models or (prov_models if configured else []),
            "catalog_models": prov_models,
            "total_requests": rec["total_requests"],
            "successful_requests": rec["successful_requests"],
            "auth_failures": rec["auth_failures"],
            "rate_limits": rec["rate_limits"],
            "timeout_errors": rec["timeout_errors"],
            "connectivity_errors": rec["connectivity_errors"],
            "last_success": (
                {
                    "model_id": rec["last_success_model"],
                    "latency_ms": rec["last_latency_ms"],
                    "at": rec["last_success_at"],
                }
                if rec["last_success_at"]
                else None
            ),
            "last_error": (
                {
                    "type": rec["last_error_type"],
                    "status_code": rec["last_error_status"],
                    "message": rec["last_error_message"],
                    "at": rec["last_error_at"],
                }
                if rec["last_error_at"]
                else None
            ),
        }

    configured_count = sum(1 for v in providers_out.values() if v["configured"])
    return {
        "ai_ready": configured_count > 0,
        "configured_provider_count": configured_count,
        "default_model": settings.AI_DEFAULT_MODEL,
        "fallback_model": settings.AI_FALLBACK_MODEL,
        "request_timeout_seconds": settings.AI_REQUEST_TIMEOUT_SECONDS,
        "probed_live": probe,
        "providers": providers_out,
        "search_providers": {
            "tavily_configured": bool(creds.tavily_api_key.strip()),
            "serper_configured": bool(creds.serper_api_key.strip()),
            "brave_configured": bool(creds.brave_api_key.strip()),
        },
    }


@router.get("/diagnostics")
async def get_runtime_diagnostics(
    probe: bool = False,
    creds=Depends(bind_request_credentials),
):
    """Administrator health and diagnostics endpoint (zero secret exposure)."""
    return await build_provider_diagnostics(creds, probe=probe)


@router.get("/status")
async def get_runtime_status(creds=Depends(bind_request_credentials)):
    providers = model_registry.get_provider_status()
    configured_models = model_registry.list_configured_models()
    search_providers = {
        "tavily": bool(creds.tavily_api_key.strip()),
        "serper": bool(creds.serper_api_key.strip()),
        "brave": bool(creds.brave_api_key.strip()),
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
async def list_runtime_models(_creds=Depends(bind_request_credentials)):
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
    _creds=Depends(bind_request_credentials),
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


@router.get("/credentials")
async def list_credentials(
    request: Request,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    env_configured = {
        "google": bool(settings.GEMINI_API_KEY.strip()),
        "openai": bool(settings.OPENAI_API_KEY.strip()),
        "anthropic": bool(settings.ANTHROPIC_API_KEY.strip()),
        "xai": bool(settings.XAI_API_KEY.strip()),
        "compatible": bool(settings.COMPATIBLE_BASE_URL.strip()),
        "tavily": bool(settings.TAVILY_API_KEY.strip()),
        "serper": bool(settings.SERPER_API_KEY.strip()),
        "brave": bool(settings.BRAVE_API_KEY.strip()),
    }

    session_providers: List[str] = []
    raw_hdr = request.headers.get("X-Lumine-Provider-Credentials")
    if raw_hdr:
        try:
            import json as _json
            parsed = _json.loads(raw_hdr)
            if isinstance(parsed, dict):
                for key_name in ("google", "openai", "anthropic", "xai", "tavily", "serper", "brave"):
                    if parsed.get(key_name):
                        session_providers.append(key_name)
                if parsed.get("compatible_base_url"):
                    session_providers.append("compatible")
        except Exception:
            pass

    saved: Dict[str, Dict[str, Any]] = {}
    if current_user:
        res = await db.execute(
            select(UserProviderCredential).where(UserProviderCredential.user_id == current_user.id)
        )
        for row in res.scalars().all():
            saved[row.provider] = {
                "provider": row.provider,
                "key_hint": row.key_hint,
                "base_url": row.base_url,
                "model_name": row.model_name,
                "is_verified": row.is_verified,
                "last_error": row.last_error,
                "updated_at": row.updated_at.isoformat() if row.updated_at else None,
            }

    return {
        "authenticated": current_user is not None,
        "env_configured": env_configured,
        "session_providers": session_providers,
        "saved_credentials": saved,
    }


@router.post("/credentials/test")
async def test_credential(
    payload: CredentialTestRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    prov = payload.provider.strip().lower()
    api_key = payload.api_key.strip()
    base_url = payload.base_url.strip()

    if current_user and not api_key and (prov != "compatible" or not base_url):
        row = (
            await db.execute(
                select(UserProviderCredential).where(
                    UserProviderCredential.user_id == current_user.id,
                    UserProviderCredential.provider == prov,
                )
            )
        ).scalar_one_or_none()
        if row:
            if not api_key:
                api_key = decrypt_secret(row.encrypted_api_key)
            if prov == "compatible" and not base_url:
                base_url = row.base_url

    return await _verify_provider_connection(provider=prov, api_key=api_key, base_url=base_url)


@router.put("/credentials")
async def save_credential(
    payload: CredentialSaveRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    prov = payload.provider.strip().lower()
    if prov not in ALLOWED_CREDENTIAL_PROVIDERS:
        raise HTTPException(status_code=400, detail=f"Unsupported provider: {payload.provider}")

    api_key = payload.api_key.strip()
    base_url = payload.base_url.strip().rstrip("/")
    model_name = payload.model_name.strip()

    if prov == "compatible":
        if not (base_url.startswith("http://") or base_url.startswith("https://")):
            raise HTTPException(
                status_code=400,
                detail="Compatible endpoint base_url must start with http:// or https://",
            )
    elif not api_key:
        raise HTTPException(status_code=400, detail="api_key is required for this provider")

    is_verified = False
    last_error: Optional[str] = None
    if payload.verify_before_save:
        probe = await _verify_provider_connection(prov, api_key, base_url)
        is_verified = bool(probe.get("valid"))
        if not is_verified:
            last_error = str(probe.get("message", "Verification failed"))

    encrypted = encrypt_secret(api_key) if api_key else ""
    hint = mask_secret(api_key) if api_key else (base_url[:36] if base_url else "")

    existing = (
        await db.execute(
            select(UserProviderCredential).where(
                UserProviderCredential.user_id == current_user.id,
                UserProviderCredential.provider == prov,
            )
        )
    ).scalar_one_or_none()

    if existing:
        existing.encrypted_api_key = encrypted
        existing.key_hint = hint
        existing.base_url = base_url
        existing.model_name = model_name
        existing.is_verified = is_verified
        existing.last_error = last_error
        existing.updated_at = datetime.utcnow()
        row = existing
    else:
        row = UserProviderCredential(
            user_id=current_user.id,
            provider=prov,
            encrypted_api_key=encrypted,
            key_hint=hint,
            base_url=base_url,
            model_name=model_name,
            is_verified=is_verified,
            last_error=last_error,
        )
        db.add(row)

    db.add(
        AuditLog(
            user_id=current_user.id,
            action="credentials.update",
            resource_type="provider_credential",
            resource_id=prov,
            details={"is_verified": is_verified, "has_base_url": bool(base_url)},
        )
    )
    await db.commit()
    await db.refresh(row)

    return {
        "provider": row.provider,
        "key_hint": row.key_hint,
        "base_url": row.base_url,
        "model_name": row.model_name,
        "is_verified": row.is_verified,
        "last_error": row.last_error,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


@router.delete("/credentials/{provider}")
async def delete_credential(
    provider: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    prov = provider.strip().lower()
    if prov not in ALLOWED_CREDENTIAL_PROVIDERS:
        raise HTTPException(status_code=400, detail=f"Unsupported provider: {provider}")

    res = await db.execute(
        select(UserProviderCredential).where(
            UserProviderCredential.user_id == current_user.id,
            UserProviderCredential.provider == prov,
        )
    )
    rows = res.scalars().all()
    for row in rows:
        await db.delete(row)

    db.add(
        AuditLog(
            user_id=current_user.id,
            action="credentials.delete",
            resource_type="provider_credential",
            resource_id=prov,
        )
    )
    await db.commit()
    return {"status": "deleted", "provider": prov}
