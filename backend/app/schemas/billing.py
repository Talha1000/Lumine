from typing import List
from datetime import datetime
from pydantic import BaseModel

class PlanOut(BaseModel):
    id: str
    name: str
    monthly_price_usd: float
    monthly_credits: int
    max_projects: int
    max_file_size_mb: int
    allowed_export_formats: List[str]
    features: List[str]

    class Config:
        from_attributes = True

class UserSubscriptionOut(BaseModel):
    plan_id: str
    status: str
    credits_remaining: int
    current_period_start: datetime
    current_period_end: datetime
    cancel_at_period_end: bool
    plan: PlanOut

    class Config:
        from_attributes = True

class CheckoutRequest(BaseModel):
    plan_id: str
    payment_method: str = "mock_card"

class CheckoutResponse(BaseModel):
    success: bool
    message: str
    new_plan_id: str
    credits_remaining: int
