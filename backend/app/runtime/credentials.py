"""
Request-Scoped Effective Provider Credentials Resolver.

Priority:
1. Explicit session/request header credentials (for live unauthenticated BYOK testing)
2. User's encrypted DB credentials (UserProviderCredential, isolated by user_id)
3. Server environment variables (settings)
"""

import contextvars
import json
from dataclasses import dataclass
from typing import AsyncGenerator, Optional
from fastapi import Depends, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models.knowledge import UserProviderCredential
from app.models.user import User
from app.services.auth_service import get_current_user_optional
from app.services.crypto_service import decrypt_secret


@dataclass
class EffectiveCredentials:
    gemini_api_key: str = ""
    openai_api_key: str = ""
    anthropic_api_key: str = ""
    xai_api_key: str = ""
    compatible_base_url: str = ""
    compatible_api_key: str = ""
    compatible_model: str = ""
    tavily_api_key: str = ""
    serper_api_key: str = ""
    brave_api_key: str = ""


_active_creds_var: contextvars.ContextVar[Optional[EffectiveCredentials]] = contextvars.ContextVar(
    "lumine_active_credentials", default=None
)


def get_effective_credentials() -> EffectiveCredentials:
    ctx_val = _active_creds_var.get()
    if ctx_val is not None:
        return ctx_val
    return EffectiveCredentials(
        gemini_api_key=settings.GEMINI_API_KEY.strip(),
        openai_api_key=settings.OPENAI_API_KEY.strip(),
        anthropic_api_key=settings.ANTHROPIC_API_KEY.strip(),
        xai_api_key=settings.XAI_API_KEY.strip(),
        compatible_base_url=settings.COMPATIBLE_BASE_URL.strip(),
        compatible_api_key=settings.COMPATIBLE_API_KEY.strip(),
        compatible_model=settings.COMPATIBLE_MODEL.strip(),
        tavily_api_key=settings.TAVILY_API_KEY.strip(),
        serper_api_key=settings.SERPER_API_KEY.strip(),
        brave_api_key=settings.BRAVE_API_KEY.strip(),
    )


def set_effective_credentials(creds: EffectiveCredentials) -> contextvars.Token:
    return _active_creds_var.set(creds)


def reset_effective_credentials(token: contextvars.Token) -> None:
    _active_creds_var.reset(token)


async def resolve_credentials_for_request(
    db: Optional[AsyncSession] = None,
    user_id: Optional[str] = None,
    request: Optional[Request] = None,
) -> EffectiveCredentials:
    creds = EffectiveCredentials(
        gemini_api_key=settings.GEMINI_API_KEY.strip(),
        openai_api_key=settings.OPENAI_API_KEY.strip(),
        anthropic_api_key=settings.ANTHROPIC_API_KEY.strip(),
        xai_api_key=settings.XAI_API_KEY.strip(),
        compatible_base_url=settings.COMPATIBLE_BASE_URL.strip(),
        compatible_api_key=settings.COMPATIBLE_API_KEY.strip(),
        compatible_model=settings.COMPATIBLE_MODEL.strip(),
        tavily_api_key=settings.TAVILY_API_KEY.strip(),
        serper_api_key=settings.SERPER_API_KEY.strip(),
        brave_api_key=settings.BRAVE_API_KEY.strip(),
    )

    # Layer 2: User-persisted encrypted DB credentials
    if db is not None and user_id:
        res = await db.execute(
            select(UserProviderCredential).where(UserProviderCredential.user_id == user_id)
        )
        for row in res.scalars().all():
            dec_key = decrypt_secret(row.encrypted_api_key)
            if row.provider == "google" and dec_key:
                creds.gemini_api_key = dec_key
            elif row.provider == "openai" and dec_key:
                creds.openai_api_key = dec_key
            elif row.provider == "anthropic" and dec_key:
                creds.anthropic_api_key = dec_key
            elif row.provider == "xai" and dec_key:
                creds.xai_api_key = dec_key
            elif row.provider == "compatible":
                if row.base_url:
                    creds.compatible_base_url = row.base_url.strip()
                if dec_key:
                    creds.compatible_api_key = dec_key
                if row.model_name:
                    creds.compatible_model = row.model_name.strip()
            elif row.provider == "tavily" and dec_key:
                creds.tavily_api_key = dec_key
            elif row.provider == "serper" and dec_key:
                creds.serper_api_key = dec_key
            elif row.provider == "brave" and dec_key:
                creds.brave_api_key = dec_key

    # Layer 1: Explicit per-session JSON header override (if user configured session keys in UI)
    if request is not None:
        raw_hdr = request.headers.get("X-Lumine-Provider-Credentials")
        if raw_hdr:
            try:
                parsed = json.loads(raw_hdr)
                if isinstance(parsed, dict):
                    if parsed.get("google"):
                        creds.gemini_api_key = str(parsed["google"]).strip()
                    if parsed.get("openai"):
                        creds.openai_api_key = str(parsed["openai"]).strip()
                    if parsed.get("anthropic"):
                        creds.anthropic_api_key = str(parsed["anthropic"]).strip()
                    if parsed.get("xai"):
                        creds.xai_api_key = str(parsed["xai"]).strip()
                    if parsed.get("compatible_base_url"):
                        creds.compatible_base_url = str(parsed["compatible_base_url"]).strip()
                    if parsed.get("compatible_api_key"):
                        creds.compatible_api_key = str(parsed["compatible_api_key"]).strip()
                    if parsed.get("compatible_model"):
                        creds.compatible_model = str(parsed["compatible_model"]).strip()
                    if parsed.get("tavily"):
                        creds.tavily_api_key = str(parsed["tavily"]).strip()
                    if parsed.get("serper"):
                        creds.serper_api_key = str(parsed["serper"]).strip()
                    if parsed.get("brave"):
                        creds.brave_api_key = str(parsed["brave"]).strip()
            except Exception:
                pass

    return creds


async def bind_request_credentials(
    request: Request,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
) -> AsyncGenerator[EffectiveCredentials, None]:
    creds = await resolve_credentials_for_request(
        db=db,
        user_id=current_user.id if current_user else None,
        request=request,
    )
    token = set_effective_credentials(creds)
    try:
        yield creds
    finally:
        reset_effective_credentials(token)
