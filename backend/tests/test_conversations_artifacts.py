import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.services.tool_registry import tool_registry

@pytest.mark.asyncio
async def test_tool_registry_calculate():
    res = tool_registry.calculate_metrics("1500000 * 1.25 + 50000")
    assert res.success is True
    assert res.output["result"] == 1925000.0

@pytest.mark.asyncio
async def test_tool_registry_business_research():
    res = tool_registry.business_research("B2B SaaS Growth Rates")
    assert res.success is True
    assert len(res.output["citations"]) > 0
    assert any("sec.gov" in c["url"] or "bvp.com" in c["url"] or "stlouisfed.org" in c["url"] for c in res.output["citations"])

@pytest.mark.asyncio
async def test_tool_registry_dataset_analysis():
    csv_data = "Month,Revenue,Expenses\n1,10000,5000\n2,12000,6000\n3,15000,7000"
    res = tool_registry.analyze_dataset(csv_data)
    assert res.success is True
    assert res.output["rows"] == 3
    assert "Revenue" in res.output["numeric_metrics"]
    assert res.output["numeric_metrics"]["Revenue"]["total"] == 37000.0

@pytest.mark.asyncio
async def test_chat_stream_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        req = {
            "message": "Create a 3-year cash flow forecast for our B2B SaaS startup"
        }
        res = await client.post("/api/v1/conversations/chat/stream", json=req)
        assert res.status_code == 200
        # Verify it returns text/event-stream
        assert "text/event-stream" in res.headers["content-type"]
