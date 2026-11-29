import pytest

@pytest.mark.asyncio
async def test_ai_classification(client):
    res = await client.post("/api/v1/ai/classify", json={
        "prompt": "Create an investor pitch deck with 6 slides for our new AI SaaS startup",
        "target_language": "en"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["detected_intent"] == "presentation_generation"
    assert data["recommended_tool"] == "presentation_creator"

@pytest.mark.asyncio
async def test_ai_document_generation(client):
    res = await client.post("/api/v1/ai/generate/document", json={
        "title": "Series A Strategic Growth Plan",
        "document_type": "strategic_plan",
        "prompt": "Expand into EMEA enterprise market",
        "target_language": "en"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["title"] == "Series A Strategic Growth Plan"
    assert len(data["sections"]) >= 3
    assert "Executive Summary" in data["markdown_content"]

@pytest.mark.asyncio
async def test_ai_presentation_generation(client):
    res = await client.post("/api/v1/ai/generate/presentation", json={
        "topic": "Global Supply Chain Optimization",
        "deck_type": "pitch_deck",
        "slide_count": 5,
        "target_language": "en"
    })
    assert res.status_code == 200
    data = res.json()
    assert len(data["slides"]) == 5
    assert data["slides"][0]["title"] == "Global Supply Chain Optimization"

@pytest.mark.asyncio
async def test_ai_spreadsheet_generation(client):
    res = await client.post("/api/v1/ai/generate/spreadsheet", json={
        "title": "3-Year Pro Forma Financial Projection",
        "scenario_type": "financial_projection",
        "prompt": "SaaS business scaling to $10M ARR",
        "target_language": "en"
    })
    assert res.status_code == 200
    data = res.json()
    assert len(data["sheets"]) >= 2
    assert "Annual Recurring Revenue (ARR)" in str(data["sheets"][0]["rows"])

@pytest.mark.asyncio
async def test_ai_diagram_generation(client):
    res = await client.post("/api/v1/ai/generate/diagram", json={
        "title": "Customer Onboarding Lifecycle",
        "diagram_type": "flowchart",
        "prompt": "From lead capture to enterprise account manager handoff",
        "target_language": "en"
    })
    assert res.status_code == 200
    data = res.json()
    assert "flowchart" in data["mermaid_code"]

@pytest.mark.asyncio
async def test_real_file_exports(client):
    # Test DOCX Export
    docx_res = await client.post("/api/v1/export/docx", json={
        "title": "Executive Audit Briefing",
        "sections": [
            {"heading": "1. Overview", "content": "Comprehensive strategic audit.", "key_points": ["Point A", "Point B"]}
        ],
        "disclaimer": "Sample disclaimer text."
    })
    assert docx_res.status_code == 200
    docx_data = docx_res.json()
    assert docx_data["format"] == "docx"
    assert "download_url" in docx_data

    # Test PPTX Export
    pptx_res = await client.post("/api/v1/export/pptx", json={
        "topic": "Enterprise Board Deck",
        "slides": [
            {
                "slide_number": 1,
                "title": "Q4 Performance",
                "subtitle": "Closing the Fiscal Year",
                "bullet_points": ["112% revenue quota attainment", "Zero churn in Tier-1 accounts"],
                "speaker_notes": "Emphasize team excellence."
            }
        ],
        "deck_type": "board_deck"
    })
    assert pptx_res.status_code == 200
    pptx_data = pptx_res.json()
    assert pptx_data["format"] == "pptx"

    # Test XLSX Export
    xlsx_res = await client.post("/api/v1/export/xlsx", json={
        "title": "Corporate Budget 2027",
        "sheets": [
            {
                "sheet_name": "OpEx",
                "headers": ["Department", "Q1", "Q2", "Q3", "Q4", "Total"],
                "rows": [["Engineering", 200000, 250000, 300000, 350000, 1100000]]
            }
        ]
    })
    assert xlsx_res.status_code == 200
    xlsx_data = xlsx_res.json()
    assert xlsx_data["format"] == "xlsx"

    # Test PDF Export
    pdf_res = await client.post("/api/v1/export/pdf", json={
        "title": "Strategic Whitepaper",
        "sections": [
            {"heading": "Abstract", "content": "Analysis of modern AI architecture.", "key_points": ["Security", "Multi-modal"]}
        ]
    })
    assert pdf_res.status_code == 200
    assert pdf_res.json()["format"] == "pdf"
