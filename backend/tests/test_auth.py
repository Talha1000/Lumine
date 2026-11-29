import pytest

@pytest.mark.asyncio
async def test_health_check(client):
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "Lumine" in data["service"]

@pytest.mark.asyncio
async def test_register_and_login(client):
    register_payload = {
        "email": "executive@lumine-corp.com",
        "password": "UltraSecurePassword2026!",
        "full_name": "Elena Rostova",
        "preferred_language": "en",
        "preferred_theme": "dark"
    }
    reg_res = await client.post("/api/v1/auth/register", json=register_payload)
    assert reg_res.status_code == 200
    token_data = reg_res.json()
    assert "access_token" in token_data
    token = token_data["access_token"]

    # Verify /auth/me
    headers = {"Authorization": f"Bearer {token}"}
    me_res = await client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    me_data = me_res.json()
    assert me_data["email"] == "executive@lumine-corp.com"
    assert me_data["full_name"] == "Elena Rostova"

    # Test login
    login_res = await client.post("/api/v1/auth/login", json={
        "email": "executive@lumine-corp.com",
        "password": "UltraSecurePassword2026!"
    })
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()

@pytest.mark.asyncio
async def test_duplicate_registration_fails(client):
    payload = {
        "email": "duplicate@lumine-corp.com",
        "password": "SecurePassword123!",
        "full_name": "Marcus Aurelius"
    }
    res1 = await client.post("/api/v1/auth/register", json=payload)
    assert res1.status_code == 200

    res2 = await client.post("/api/v1/auth/register", json=payload)
    assert res2.status_code == 400
    assert "already exists" in res2.json()["detail"]
