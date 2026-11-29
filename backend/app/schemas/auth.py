from typing import Optional
from pydantic import BaseModel, EmailStr

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str = "Business Leader"
    preferred_language: str = "en"
    preferred_theme: str = "system"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int

class UserOut(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    role: str
    preferred_language: str
    preferred_theme: str
    is_active: bool

    class Config:
        from_attributes = True

class PreferencesUpdate(BaseModel):
    preferred_language: Optional[str] = None
    preferred_theme: Optional[str] = None
    full_name: Optional[str] = None
