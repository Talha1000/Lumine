from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.user import User
from app.models.workspace import Workspace
from app.schemas.auth import UserRegister, UserLogin, Token, UserOut, PreferencesUpdate
from app.services.auth_service import get_password_hash, verify_password, create_access_token, get_current_user
from app.services.billing_service import get_or_create_user_subscription

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token)
async def register(payload: UserRegister, db: AsyncSession = Depends(get_db)):
    # Check existing user
    res = await db.execute(select(User).where(User.email == payload.email))
    existing = res.scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email address already exists.")

    new_user = User(
        email=payload.email,
        hashed_password=get_password_hash(payload.password),
        full_name=payload.full_name,
        preferred_language=payload.preferred_language,
        preferred_theme=payload.preferred_theme,
        role="owner"
    )
    db.add(new_user)
    await db.flush()

    # Automatically create default workspace
    default_ws = Workspace(
        name=f"{payload.full_name}'s Enterprise",
        slug=f"workspace-{new_user.id[:8]}",
        owner_id=new_user.id
    )
    db.add(default_ws)

    # Initialize Free subscription
    await get_or_create_user_subscription(new_user.id, db)
    await db.commit()

    token = create_access_token(data={"sub": new_user.id, "email": new_user.email})
    return Token(access_token=token, expires_in=86400)

@router.post("/login", response_model=Token)
async def login(payload: UserLogin, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(User).where(User.email == payload.email))
    user = res.scalar_one_or_none()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")

    token = create_access_token(data={"sub": user.id, "email": user.email})
    return Token(access_token=token, expires_in=86400)

@router.get("/me", response_model=UserOut)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.patch("/preferences", response_model=UserOut)
async def update_preferences(
    payload: PreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if payload.preferred_language is not None:
        current_user.preferred_language = payload.preferred_language
    if payload.preferred_theme is not None:
        current_user.preferred_theme = payload.preferred_theme
    if payload.full_name is not None:
        current_user.full_name = payload.full_name

    await db.commit()
    await db.refresh(current_user)
    return current_user
