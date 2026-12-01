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
async def test_tool_registry_web_research_and_ssrf_guard():
    from app.tools.web_research import is_safe_public_url
    safe_pub, _ = is_safe_public_url("https://example.com")
    safe_local, reason = is_safe_public_url("http://127.0.0.1:8001/health")
    safe_meta, _ = is_safe_public_url("http://169.254.169.254/latest/meta-data/")
    assert safe_pub is True
    assert safe_local is False and reason is not None
    assert safe_meta is False

    res = await tool_registry.execute_tool("run_python", {"code": "print(sum([10, 20, 30]))"})
    assert res.success is True
    assert "60" in res.output["stdout"]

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

@pytest.mark.asyncio
async def test_pandas_data_engine():
    from app.services.data_analysis import data_engine
    csv_sample = """Product,Region,Sales,Quantity
Widget A,North,1500,10
Widget B,South,3200,20
Widget A,South,1200,8
Widget C,North,9800,50
Widget B,North,2900,18
"""
    result = data_engine.analyze_csv(csv_sample)
    assert result.row_count == 5
    assert result.column_count == 4
    assert "Sales" in result.columns
    assert any("Sales" in insight for insight in result.summary_insights)
    assert len(result.chart_suggestions) > 0
    assert result.is_demo_output is False

@pytest.mark.asyncio
async def test_analyze_spreadsheet_api():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        payload = {
            "csv_raw_text": "Dept,Budget,Actual\nSales,100000,95000\nEng,200000,210000\nMarketing,50000,48000"
        }
        res = await client.post("/api/v1/ai/analyze/spreadsheet", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert data["row_count"] == 3
        assert data["column_count"] == 3
        assert len(data["summary_insights"]) >= 1
        assert len(data["recommended_actions"]) >= 1
