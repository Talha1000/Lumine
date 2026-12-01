import logging
from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.config import settings
from app.database import engine, Base, AsyncSessionLocal
from app.middleware.rate_limit import SlidingWindowRateLimiter
from app.runtime.credentials import bind_request_credentials
from app.runtime.model_registry import model_registry
from app.routers.runtime import build_provider_diagnostics
from app.services.billing_service import seed_subscription_plans
from app.routers import auth, workspaces, projects, ai, export, billing, conversations, artifacts, runtime, files, memory, tools

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("lumine.core")


async def _ensure_sqlite_columns(conn) -> None:
    """Safely adds newly introduced columns when upgrading an existing SQLite database."""
    if "sqlite" not in settings.DATABASE_URL:
        return
    migrations = [
        ("conversations", "is_pinned", "BOOLEAN DEFAULT 0"),
        ("conversations", "summary_text", "TEXT DEFAULT ''"),
        ("conversations", "parent_conversation_id", "VARCHAR(36)"),
        ("conversations", "branched_from_message_id", "VARCHAR(36)"),
        ("messages", "citations", "JSON DEFAULT '[]'"),
        ("messages", "model_id", "VARCHAR(100)"),
        ("messages", "provider", "VARCHAR(40)"),
        ("messages", "input_tokens", "INTEGER DEFAULT 0"),
        ("messages", "output_tokens", "INTEGER DEFAULT 0"),
        ("messages", "latency_ms", "FLOAT DEFAULT 0.0"),
        ("messages", "is_edited", "BOOLEAN DEFAULT 0"),
    ]
    for table, col, col_def in migrations:
        rows = (await conn.execute(text(f"PRAGMA table_info({table})"))).fetchall()
        existing = {r[1] for r in rows}
        if col not in existing:
            await conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {col} {col_def}"))


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing Lumine Database Models & Seed Data...")
    if "dev-only" in settings.SECRET_KEY and settings.ENVIRONMENT == "production":
        logger.warning("SECURITY WARNING: Default SECRET_KEY in production! Set SECRET_KEY environment variable.")

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        await _ensure_sqlite_columns(conn)

    async with AsyncSessionLocal() as session:
        await seed_subscription_plans(session)
    logger.info("Lumine Database Ready.")
    yield
    logger.info("Shutting down Lumine...")
    await engine.dispose()


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Lumine General-Purpose AI Assistant & Professional Intelligence Platform API",
    lifespan=lifespan,
    docs_url=f"{settings.API_V1_STR}/docs",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)

app.add_middleware(SlidingWindowRateLimiter, requests_per_minute=settings.RATE_LIMIT_REQUESTS_PER_MINUTE)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(workspaces.router, prefix=settings.API_V1_STR)
app.include_router(projects.router, prefix=settings.API_V1_STR)
app.include_router(ai.router, prefix=settings.API_V1_STR)
app.include_router(conversations.router, prefix=settings.API_V1_STR)
app.include_router(artifacts.router, prefix=settings.API_V1_STR)
app.include_router(export.router, prefix=settings.API_V1_STR)
app.include_router(billing.router, prefix=settings.API_V1_STR)
app.include_router(runtime.router, prefix=settings.API_V1_STR)
app.include_router(files.router, prefix=settings.API_V1_STR)
app.include_router(memory.router, prefix=settings.API_V1_STR)
app.include_router(tools.router, prefix=settings.API_V1_STR)


@app.get("/health")
@app.get(f"{settings.API_V1_STR}/health")
async def health_check(_creds=Depends(bind_request_credentials)):
    configured = model_registry.list_configured_models()
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "configured_models": [m.id for m in configured],
        "ai_mode": "multi_provider" if configured else "unconfigured",
    }


@app.get("/health/providers")
@app.get(f"{settings.API_V1_STR}/health/providers")
async def provider_health_diagnostics(
    probe: bool = False,
    creds=Depends(bind_request_credentials),
):
    return await build_provider_diagnostics(creds, probe=probe)
