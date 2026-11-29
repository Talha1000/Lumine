import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Integer, Float, Boolean, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class SubscriptionPlan(Base):
    __tablename__ = "subscription_plans"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)  # free, plus, pro, premium
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    monthly_price_usd: Mapped[float] = mapped_column(Float, default=0.0)
    monthly_credits: Mapped[int] = mapped_column(Integer, default=25)
    max_projects: Mapped[int] = mapped_column(Integer, default=3)
    max_file_size_mb: Mapped[int] = mapped_column(Integer, default=5)
    allowed_export_formats: Mapped[list] = mapped_column(JSON, default=lambda: ["markdown", "csv", "pdf"])
    features: Mapped[list] = mapped_column(JSON, default=list)

class UserSubscription(Base):
    __tablename__ = "user_subscriptions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    plan_id: Mapped[str] = mapped_column(String(50), ForeignKey("subscription_plans.id"), default="free", nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="active")  # active, canceled, past_due
    credits_remaining: Mapped[int] = mapped_column(Integer, default=25)
    current_period_start: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    current_period_end: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    cancel_at_period_end: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="subscription")
    plan = relationship("SubscriptionPlan")

class UsageRecord(Base):
    __tablename__ = "usage_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    action_type: Mapped[str] = mapped_column(String(100), nullable=False)
    credits_consumed: Mapped[int] = mapped_column(Integer, default=1)
    meta_info: Mapped[dict] = mapped_column(JSON, default=dict)
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="usage_records")
