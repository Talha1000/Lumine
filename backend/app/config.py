import os
from typing import List
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "Lumine AI Intelligence Platform"
    VERSION: str = "2.0.0"
    API_V1_STR: str = "/api/v1"

    # Environment
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    DEBUG: bool = os.getenv("DEBUG", "true").lower() == "true"

    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "lumine-dev-only-secret-key-change-in-production-min-32-chars")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # Database (SQLite locally; PostgreSQL via DATABASE_URL)
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "sqlite+aiosqlite:////tmp/lumine.db" if os.getenv("VERCEL") else "sqlite+aiosqlite:///./lumine.db",
    )
    REDIS_URL: str = os.getenv("REDIS_URL", "")

    # Multi-Provider LLM Credentials & Endpoints
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_BASE_URL: str = os.getenv("GEMINI_BASE_URL", "https://generativelanguage.googleapis.com/v1beta")

    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_BASE_URL: str = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")

    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    ANTHROPIC_BASE_URL: str = os.getenv("ANTHROPIC_BASE_URL", "https://api.anthropic.com/v1")

    XAI_API_KEY: str = os.getenv("XAI_API_KEY", "")
    XAI_BASE_URL: str = os.getenv("XAI_BASE_URL", "https://api.x.ai/v1")

    COMPATIBLE_BASE_URL: str = os.getenv("COMPATIBLE_BASE_URL", "")
    COMPATIBLE_API_KEY: str = os.getenv("COMPATIBLE_API_KEY", "")
    COMPATIBLE_MODEL: str = os.getenv("COMPATIBLE_MODEL", "llama3.1:8b")

    AI_DEFAULT_MODEL: str = os.getenv("AI_DEFAULT_MODEL", "gemini-2.5-flash")
    AI_FALLBACK_MODEL: str = os.getenv("AI_FALLBACK_MODEL", "gpt-4o-mini")
    AI_EMBEDDING_MODEL: str = os.getenv("AI_EMBEDDING_MODEL", "text-embedding-004")

    # Web Search Providers
    TAVILY_API_KEY: str = os.getenv("TAVILY_API_KEY", "")
    SERPER_API_KEY: str = os.getenv("SERPER_API_KEY", "")
    BRAVE_API_KEY: str = os.getenv("BRAVE_API_KEY", "")

    # Execution Sandbox & Security Limits
    CODE_SANDBOX_TIMEOUT_SECONDS: int = int(os.getenv("CODE_SANDBOX_TIMEOUT_SECONDS", "12"))
    CODE_SANDBOX_MEMORY_MB: int = int(os.getenv("CODE_SANDBOX_MEMORY_MB", "256"))
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = int(os.getenv("RATE_LIMIT_REQUESTS_PER_MINUTE", "60"))

    # Storage
    _BASE_STORAGE: str = "/tmp/lumine_storage" if os.getenv("VERCEL") else os.path.join(os.getcwd(), "storage")
    STORAGE_DIR: str = _BASE_STORAGE
    UPLOAD_DIR: str = os.path.join(_BASE_STORAGE, "uploads")
    EXPORT_DIR: str = os.path.join(_BASE_STORAGE, "exports")
    SANDBOX_DIR: str = os.path.join(_BASE_STORAGE, "sandbox_artifacts")

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://localhost:8001",
    ] + (
        [f"https://{os.getenv('VERCEL_URL')}"] if os.getenv("VERCEL_URL") else []
    ) + (
        [f"https://{os.getenv('VERCEL_PROJECT_PRODUCTION_URL')}"]
        if os.getenv("VERCEL_PROJECT_PRODUCTION_URL")
        else []
    )

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()

os.makedirs(settings.STORAGE_DIR, exist_ok=True)
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.EXPORT_DIR, exist_ok=True)
os.makedirs(settings.SANDBOX_DIR, exist_ok=True)
