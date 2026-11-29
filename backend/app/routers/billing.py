from typing import List
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.user import User
from app.models.subscription import SubscriptionPlan, UserSubscription
from app.schemas.billing import PlanOut, UserSubscriptionOut, CheckoutRequest, CheckoutResponse
from app.services.auth_service import get_current_user
from app.services.billing_service import get_or_create_user_subscription

router = APIRouter(prefix="/billing", tags=["Subscriptions & Billing"])

@router.get("/plans", response_model=List[PlanOut])
async def list_plans(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(SubscriptionPlan).order_by(SubscriptionPlan.monthly_price_usd.asc()))
    plans = res.scalars().all()
    return plans

@router.get("/subscription", response_model=UserSubscriptionOut)
async def get_my_subscription(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    sub = await get_or_create_user_subscription(current_user.id, db)
    plan_res = await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.id == sub.plan_id))
    plan = plan_res.scalar_one()

    return UserSubscriptionOut(
        plan_id=sub.plan_id,
        status=sub.status,
        credits_remaining=sub.credits_remaining,
        current_period_start=sub.current_period_start,
        current_period_end=sub.current_period_end,
        cancel_at_period_end=sub.cancel_at_period_end,
        plan=PlanOut.from_orm(plan)
    )

@router.post("/checkout", response_model=CheckoutResponse)
async def process_checkout(
    payload: CheckoutRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    plan_res = await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.id == payload.plan_id))
    plan = plan_res.scalar_one_or_none()
    if not plan:
        raise HTTPException(status_code=400, detail="Invalid plan selected.")

    sub = await get_or_create_user_subscription(current_user.id, db)
    sub.plan_id = plan.id
    sub.status = "active"
    sub.credits_remaining += plan.monthly_credits
    sub.current_period_start = datetime.utcnow()
    sub.current_period_end = datetime.utcnow() + timedelta(days=30)
    sub.cancel_at_period_end = False

    await db.commit()

    return CheckoutResponse(
        success=True,
        message=f"Successfully subscribed to {plan.name}! {plan.monthly_credits} credits have been allocated to your account.",
        new_plan_id=plan.id,
        credits_remaining=sub.credits_remaining
    )

@router.post("/cancel")
async def cancel_subscription(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    sub = await get_or_create_user_subscription(current_user.id, db)
    sub.cancel_at_period_end = True
    await db.commit()
    return {"success": True, "message": "Subscription set to cancel at end of current billing period."}
