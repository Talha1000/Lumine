import os
from typing import List
from pydantic import computed_field
from pydantic_settings import BaseSettings, SettingsConfigDict


def _default_database_url() -> str:
    return "sqlite+aiosqlite:////tmp/lumine.db" if os.getenv("VERCEL") else "sqlite+aiosqlite:///./lumine.db"


def _default_base_storage() -> str:
    return "/tmp/lumine_storage" if os.getenv("VERCEL") else os.path.join(os.getcwd(), "storage")


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env", "backend/.env", "../.env"),
        case_sensitive=True,
        extra="ignore",
    )

    PROJECT_NAME: str = "Lumine AI Intelligence Platform"
    VERSION: str = "2.0.0"
    API_V1_STR: str = "/api/v1"

    # Environment
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # Security
    SECRET_KEY: str = "lumine-dev-only-secret-key-change-in-production-min-32-chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # Database (SQLite locally; PostgreSQL via DATABASE_URL)
    DATABASE_URL: str = _default_database_url()
    REDIS_URL: str = ""

    # Multi-Provider LLM Credentials & Endpoints
    GEMINI_API_KEY: str = ""
    GEMINI_BASE_URL: str = "https://generativelanguage.googleapis.com/v1beta"
    GEMINI_MODEL: str = "gemini-2.5-flash"
    GEMINI_REASONING_MODEL: str = "gemini-2.5-pro"

    OPENAI_API_KEY: str = ""
    OPENAI_BASE_URL: str = "https://api.openai.com/v1"
    OPENAI_MODEL: str = "gpt-4o-mini"
    OPENAI_REASONING_MODEL: str = "gpt-4o"

    ANTHROPIC_API_KEY: str = ""
    ANTHROPIC_BASE_URL: str = "https://api.anthropic.com/v1"
    ANTHROPIC_MODEL: str = "claude-3-5-haiku-latest"
    ANTHROPIC_REASONING_MODEL: str = "claude-3-7-sonnet-latest"

    XAI_API_KEY: str = ""
    XAI_BASE_URL: str = "https://api.x.ai/v1"
    XAI_MODEL: str = "grok-3-mini"
    XAI_REASONING_MODEL: str = "grok-3"

    COMPATIBLE_BASE_URL: str = ""
    COMPATIBLE_API_KEY: str = ""
    COMPATIBLE_MODEL: str = "llama3.1:8b"

    # Global Routing & Modality Model Preferences
    AI_DEFAULT_MODEL: str = "gemini-2.5-flash"
    AI_FALLBACK_MODEL: str = "gpt-4o-mini"
    AI_EMBEDDING_MODEL: str = "text-embedding-004"
    AI_REQUEST_TIMEOUT_SECONDS: float = 60.0

    OPENAI_IMAGE_MODEL: str = "gpt-image-1"
    GEMINI_IMAGE_MODEL: str = "imagen-3.0-generate-002"
    OPENAI_STT_MODEL: str = "whisper-1"
    OPENAI_TTS_MODEL: str = "gpt-4o-mini-tts"

    # Web Search Providers
    TAVILY_API_KEY: str = ""
    SERPER_API_KEY: str = ""
    BRAVE_API_KEY: str = ""

    # Execution Sandbox & Security Limits
    CODE_SANDBOX_TIMEOUT_SECONDS: int = 12
    CODE_SANDBOX_MEMORY_MB: int = 256
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = 60

    # Storage
    STORAGE_DIR: str = _default_base_storage()
    UPLOAD_DIR: str = os.path.join(_default_base_storage(), "uploads")
    EXPORT_DIR: str = os.path.join(_default_base_storage(), "exports")
    SANDBOX_DIR: str = os.path.join(_default_base_storage(), "sandbox_artifacts")

    # Vercel environment hostnames (optional)
    VERCEL_URL: str = ""
    VERCEL_PROJECT_PRODUCTION_URL: str = ""

    @computed_field
    @property
    def CORS_ORIGINS(self) -> List[str]:
        origins = [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:8000",
            "http://localhost:8001",
        ]
        if self.VERCEL_URL:
            origins.append(f"https://{self.VERCEL_URL}")
        if self.VERCEL_PROJECT_PRODUCTION_URL:
            origins.append(f"https://{self.VERCEL_PROJECT_PRODUCTION_URL}")
        return origins


settings = Settings()

os.makedirs(settings.STORAGE_DIR, exist_ok=True)
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.EXPORT_DIR, exist_ok=True)
os.makedirs(settings.SANDBOX_DIR, exist_ok=True)
