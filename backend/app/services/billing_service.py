from datetime import datetime, timedelta
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models.subscription import SubscriptionPlan, UserSubscription, UsageRecord
from app.models.user import User
from app.models.project import Project

DEFAULT_PLANS = [
    {
        "id": "free",
        "name": "Free Starter",
        "monthly_price_usd": 0.0,
        "monthly_credits": 25,
        "max_projects": 3,
        "max_file_size_mb": 5,
        "allowed_export_formats": ["markdown", "csv", "pdf"],
        "features": [
            "25 AI Generation Credits / month",
            "Up to 3 Active Projects",
            "Basic Markdown, CSV, and PDF exports",
            "Access to standard business templates",
            "Community Support"
        ]
    },
    {
        "id": "plus",
        "name": "Professional Plus",
        "monthly_price_usd": 19.0,
        "monthly_credits": 300,
        "max_projects": 15,
        "max_file_size_mb": 25,
        "allowed_export_formats": ["markdown", "csv", "pdf", "docx", "pptx", "xlsx"],
        "features": [
            "300 AI Generation Credits / month",
            "Up to 15 Active Projects",
            "Full Editable PPTX, DOCX & XLSX exports",
            "Automated Spreadsheet & Financial Ingestion",
            "Enhanced execution speed",
            "Priority Email Support"
        ]
    },
    {
        "id": "pro",
        "name": "Executive Pro",
        "monthly_price_usd": 49.0,
        "monthly_credits": 1000,
        "max_projects": 50,
        "max_file_size_mb": 100,
        "allowed_export_formats": ["markdown", "csv", "pdf", "docx", "pptx", "xlsx", "svg"],
        "features": [
            "1,000 AI Generation Credits / month",
            "Up to 50 Active Projects",
            "Vector SVG Diagram export",
            "Cross-Tool Context Workflow chaining",
            "Gemini Pro deep research reasoning",
            "Dedicated Slack channel"
        ]
    },
    {
        "id": "premium",
        "name": "Enterprise Premium",
        "monthly_price_usd": 129.0,
        "monthly_credits": 3500,
        "max_projects": 9999,
        "max_file_size_mb": 500,
        "allowed_export_formats": ["markdown", "csv", "pdf", "docx", "pptx", "xlsx", "svg", "json"],
        "features": [
            "3,500 AI Generation Credits / month",
            "Unlimited Projects & Custom Workspaces",
            "White-label document & slide branding",
            "Custom corporate templates",
            "Enterprise SLA & dedicated account manager"
        ]
    }
]

async def seed_subscription_plans(db: AsyncSession):
    for plan_data in DEFAULT_PLANS:
        res = await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.id == plan_data["id"]))
        existing = res.scalar_one_or_none()
        if not existing:
            plan = SubscriptionPlan(**plan_data)
            db.add(plan)
    await db.commit()

async def get_or_create_user_subscription(user_id: str, db: AsyncSession) -> UserSubscription:
    res = await db.execute(
        select(UserSubscription)
        .where(UserSubscription.user_id == user_id)
    )
    sub = res.scalar_one_or_none()
    if not sub:
        sub = UserSubscription(
            user_id=user_id,
            plan_id="free",
            status="active",
            credits_remaining=25,
            current_period_start=datetime.utcnow(),
            current_period_end=datetime.utcnow() + timedelta(days=30),
            cancel_at_period_end=False
        )
        db.add(sub)
        await db.commit()
        await db.refresh(sub)
    return sub

async def check_user_entitlement(
    user_id: str,
    action_type: str,
    cost_credits: int = 1,
    export_format: Optional[str] = None,
    db: AsyncSession = None
):
    sub = await get_or_create_user_subscription(user_id, db)
    plan_res = await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.id == sub.plan_id))
    plan = plan_res.scalar_one_or_none()

    if not plan:
        raise HTTPException(status_code=500, detail="Subscription plan not configured")

    # Check export format permissions if applicable
    if export_format and export_format.lower() not in [fmt.lower() for fmt in plan.allowed_export_formats]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Exporting in .{export_format.upper()} requires an upgraded subscription plan. Your current plan ({plan.name}) supports: {', '.join(plan.allowed_export_formats)}."
        )

    # Check credits
    if sub.credits_remaining < cost_credits:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=f"Insufficient AI credits ({sub.credits_remaining} remaining, {cost_credits} required). Please upgrade your subscription."
        )

    return sub, plan

async def consume_credits(
    user_id: str,
    action_type: str,
    cost_credits: int,
    meta_info: dict,
    db: AsyncSession
):
    sub = await get_or_create_user_subscription(user_id, db)
    sub.credits_remaining = max(0, sub.credits_remaining - cost_credits)
    
    usage = UsageRecord(
        user_id=user_id,
        action_type=action_type,
        credits_consumed=cost_credits,
        meta_info=meta_info,
        timestamp=datetime.utcnow()
    )
    db.add(usage)
    await db.commit()
