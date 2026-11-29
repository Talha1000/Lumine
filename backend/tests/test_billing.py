import pytest

@pytest.mark.asyncio
async def test_list_plans(client):
    res = await client.get("/api/v1/billing/plans")
    assert res.status_code == 200
    plans = res.json()
    assert len(plans) == 4
    plan_ids = [p["id"] for p in plans]
    assert "free" in plan_ids
    assert "plus" in plan_ids
    assert "pro" in plan_ids
    assert "premium" in plan_ids

@pytest.mark.asyncio
async def test_user_subscription_flow(client):
    # Register user
    reg = await client.post("/api/v1/auth/register", json={
        "email": "subscriber@lumine.com",
        "password": "Password123!",
        "full_name": "Sarah Connor"
    })
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Check default Free subscription
    sub_res = await client.get("/api/v1/billing/subscription", headers=headers)
    assert sub_res.status_code == 200
    sub_data = sub_res.json()
    assert sub_data["plan_id"] == "free"
    assert sub_data["credits_remaining"] == 25

    # Upgrade to Pro
    checkout_res = await client.post("/api/v1/billing/checkout", json={
        "plan_id": "pro",
        "payment_method": "mock_card"
    }, headers=headers)
    assert checkout_res.status_code == 200
    checkout_data = checkout_res.json()
    assert checkout_data["success"] is True
    assert checkout_data["new_plan_id"] == "pro"
    assert checkout_data["credits_remaining"] > 1000

    # Verify updated subscription
    sub_res2 = await client.get("/api/v1/billing/subscription", headers=headers)
    assert sub_res2.status_code == 200
    assert sub_res2.json()["plan_id"] == "pro"
