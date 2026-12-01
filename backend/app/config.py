import os
from typing import List
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Lumine AI Business Solutions"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Environment
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "lumine-hyper-secure-secret-key-for-jwt-signing-2026-min-32-chars")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # Database (Default to SQLite for local dev; use /tmp on read-only serverless filesystems or PostgreSQL via DATABASE_URL)
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "sqlite+aiosqlite:////tmp/lumine.db" if os.getenv("VERCEL") else "sqlite+aiosqlite:///./lumine.db",
    )
    
    # AI Provider
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    AI_DEFAULT_MODEL: str = os.getenv("AI_DEFAULT_MODEL", "gemini-2.5-flash")
    AI_FALLBACK_MODEL: str = os.getenv("AI_FALLBACK_MODEL", "gemini-1.5-flash")
    AI_EMBEDDING_MODEL: str = os.getenv("AI_EMBEDDING_MODEL", "text-embedding-004")
    
    # Storage
    _BASE_STORAGE: str = "/tmp/lumine_storage" if os.getenv("VERCEL") else os.path.join(os.getcwd(), "storage")
    STORAGE_DIR: str = _BASE_STORAGE
    UPLOAD_DIR: str = os.path.join(_BASE_STORAGE, "uploads")
    EXPORT_DIR: str = os.path.join(_BASE_STORAGE, "exports")
    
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

# Ensure storage directories exist
os.makedirs(settings.STORAGE_DIR, exist_ok=True)
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.EXPORT_DIR, exist_ok=True)
