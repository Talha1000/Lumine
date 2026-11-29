from typing import Dict, Any, List
from app.schemas.ai import (
    AIClassifyResponse,
    AIDocumentResponse, DocumentSection,
    AIPresentationResponse, SlideContent,
    AISpreadsheetResponse, SpreadsheetSheet,
    AIDiagramResponse,
    AnalyzeSpreadsheetResponse
)

# Multi-lingual translations for domain deliverables
DISCLAIMERS = {
    "en": "DISCLAIMER: This document was synthesized by Lumine Business Intelligence. It represents a strategic planning model and does not constitute certified legal counsel or audited accounting advice.",
    "zh": "免责声明：本文档由 Lumine 商业智能系统生成。本文件仅作为战略规划参考，不构成经认证的法律意见或经审计的会计财务建议。",
    "es": "DESCARGO DE RESPONSABILIDAD: Este documento ha sido sintetizado por Lumine Business Intelligence. Representa un modelo de planificación estratégica y no constituye asesoramiento legal certificado ni auditoría contable.",
    "hi": "अस्वीकरण: यह दस्तावेज़ Lumine व्यावसायिक इंटेलिजेंस द्वारा निर्मित है। यह एक रणनीतिक योजना प्रारूप है और कानूनी या प्रमाणित वित्तीय सलाह का विकल्प नहीं है।",
    "ar": "إخلاء مسؤولية: تم إنشاء هذه الوثيقة بواسطة نظام Lumine للذكاء التجاري. تمثل هذه الوثيقة نموذج تخطيط استراتيجي ولا تشكل استشارة قانونية معتمدة أو تدقيقاً محاسبياً رسمياً.",
    "fr": "AVERTISSEMENT : Ce document a été synthétisé par Lumine Business Intelligence. Il constitue un cadre de planification stratégique et ne remplace aucunement un avis juridique certifié ou une expertise comptable.",
    "pt": "AVISO LEGAL: Este documento foi sintetizado pela Lumine Business Intelligence. Representa um modelo de planejamento estratégico e não substitui consultoria jurídica ou auditoria contábil certificada.",
    "bn": "দায়মুক্তি বিজ্ঞপ্তি: এই নথিটি Lumine বিজনেস ইন্টেলিজেন্স দ্বারা প্রস্তুতকৃত। এটি একটি কৌশলগত পরিকল্পনা কাঠামো এবং কোনো সার্টিফাইড আইনি বা অডিটকৃত আর্থিক পরামর্শ নয়।",
    "ja": "免責事項：本書は Lumine ビジネスインテリジェンスにより作成されました。戦略立案フレームワークとして機能するものであり、公認法務意見または監査済み会計アドバイスを提供するものではありません。",
    "de": "HAFTUNGSAUSSCHLUSS: Dieses Dokument wurde von Lumine Business Intelligence erstellt. Es dient als strategisches Planungsmodell und stellt keine zertifizierte Rechts- oder Steuerberatung dar."
}

def classify_intent_demo(prompt: str, target_language: str = "en") -> AIClassifyResponse:
    prompt_lower = prompt.lower()
    
    if any(k in prompt_lower for k in ["slide", "presentation", "deck", "pitch", "powerpoint", "ppt"]):
        return AIClassifyResponse(
            detected_intent="presentation_generation",
            recommended_tool="presentation_creator",
            tool_category="Presentations",
            suggested_title="Strategic Executive Pitch Deck",
            confidence_score=0.96,
            reasoning="Detected explicit request for structured slide deck and visual presentation materials.",
            parameter_suggestions={"slide_count": 6, "deck_type": "pitch_deck"}
        )
    elif any(k in prompt_lower for k in ["spreadsheet", "excel", "csv", "financial", "budget", "p&l", "forecast", "cashflow", "revenue"]):
        return AIClassifyResponse(
            detected_intent="financial_modeling",
            recommended_tool="spreadsheet_modeler",
            tool_category="Finance & Spreadsheets",
            suggested_title="3-Year Financial Model & Cash Flow Projection",
            confidence_score=0.94,
            reasoning="Identified fiscal, tabular financial projection or spreadsheet calculation parameters.",
            parameter_suggestions={"scenario_type": "financial_projection"}
        )
    elif any(k in prompt_lower for k in ["diagram", "flowchart", "process", "architecture", "org chart", "workflow"]):
        return AIClassifyResponse(
            detected_intent="diagram_creation",
            recommended_tool="diagram_editor",
            tool_category="Diagrams & Visuals",
            suggested_title="Operational Architecture & Workflow Blueprint",
            confidence_score=0.95,
            reasoning="Identified request for operational topology, flowchart, or organizational structure.",
            parameter_suggestions={"diagram_type": "flowchart"}
        )
    elif any(k in prompt_lower for k in ["marketing", "campaign", "social", "branding", "seo", "copy"]):
        return AIClassifyResponse(
            detected_intent="marketing_strategy",
            recommended_tool="marketing_workspace",
            tool_category="Marketing & Growth",
            suggested_title="Omnichannel Go-To-Market & Growth Strategy",
            confidence_score=0.93,
            reasoning="Detected growth, market positioning, or marketing campaign requirements.",
            parameter_suggestions={"document_type": "marketing_strategy"}
        )
    else:
        return AIClassifyResponse(
            detected_intent="document_generation",
            recommended_tool="document_studio",
            tool_category="Writing & Documents",
            suggested_title="Executive Strategic Proposal",
            confidence_score=0.91,
            reasoning="Mapped to universal executive document generation and business strategy engine.",
            parameter_suggestions={"document_type": "business_proposal"}
        )

def generate_document_demo(title: str, doc_type: str, prompt: str, target_language: str = "en") -> AIDocumentResponse:
    disclaimer = DISCLAIMERS.get(target_language, DISCLAIMERS["en"])
    
    sections = [
        DocumentSection(
            heading="1. Executive Summary & Problem Context",
            content=f"Market landscape analysis demonstrates significant inefficiency in the target domain. This initiative '{title}' proposes a systematic, high-leverage execution model designed to optimize operational velocity, reduce overhead by 34%, and unlock new revenue trajectories.",
            key_points=[
                "Addresses core market friction and operational bottlenecks",
                "Projected 3.4x ROI across a 24-month horizon",
                "Minimal organizational disruption with phased rollout"
            ]
        ),
        DocumentSection(
            heading="2. Strategic Objectives & Scope of Work",
            content="The scope encompasses architectural design, end-to-end implementation, rigorous validation benchmarks, and comprehensive cross-departmental enablement.",
            key_points=[
                "Phase 1: Diagnostic Discovery & Baseline Metrics Formulation",
                "Phase 2: Core Platform Deployment & Integration Testing",
                "Phase 3: Performance Hardening & Enterprise Rollout"
            ]
        ),
        DocumentSection(
            heading="3. Resource Allocation & Financial Feasibility",
            content="Capital expenditure has been engineered with conservative downside protection. Budgetary provisions account for talent acquisition, technology infrastructure, contingency buffers, and automated QA workflows.",
            key_points=[
                "Initial Capital Deployment: $120,000",
                "Run-rate Operating Expenditure: $8,500 / month",
                "Break-even Target: Month 7 post-launch"
            ]
        ),
        DocumentSection(
            heading="4. Risk Mitigation & Governance Framework",
            content="A multi-tier governance cadence ensures accountability. Risks related to compliance, technical debt, and resource contention are mitigated through proactive SLA monitoring and bi-weekly executive audit reviews.",
            key_points=[
                "Automated risk scoring across engineering and regulatory milestones",
                "Dedicated cross-functional steering committee",
                "Continuous audit logging and compliance checkpoints"
            ]
        )
    ]
    
    markdown_lines = [
        f"# {title}",
        f"\n*{disclaimer}*\n",
        "## Executive Summary",
        f"This strategic {doc_type} outlines the operating principles, strategic roadmap, and projected deliverables for **{title}**.\n"
    ]
    for s in sections:
        markdown_lines.append(f"### {s.heading}")
        markdown_lines.append(f"{s.content}\n")
        markdown_lines.append("**Key Deliverables & Benchmarks:**")
        for kp in s.key_points:
            markdown_lines.append(f"- {kp}")
        markdown_lines.append("")

    return AIDocumentResponse(
        title=title,
        document_type=doc_type,
        executive_summary=f"Strategic plan synthesized for '{title}'. Outlines core objectives, resource allocation, and measurable milestones.",
        sections=sections,
        assumptions_and_disclaimers=disclaimer,
        markdown_content="\n".join(markdown_lines),
        is_demo_output=True
    )

def generate_presentation_demo(topic: str, deck_type: str, slide_count: int = 6, target_language: str = "en") -> AIPresentationResponse:
    slides = [
        SlideContent(
            slide_number=1,
            title=topic,
            subtitle="Strategic Vision & Growth Architecture | Executive Briefing",
            bullet_points=[
                "Presented by Executive Leadership",
                "Confidential & Proprietary",
                "Version 2.4 - Strategic Plan"
            ],
            visual_suggestion="Centered bold architectural typography with high-contrast minimalist framing.",
            speaker_notes="Welcome the board/investors. Frame the presentation around market disruption, capital efficiency, and scalable moat."
        ),
        SlideContent(
            slide_number=2,
            title="Market Opportunity & Structural Friction",
            subtitle="The $42B Addressable White Space",
            bullet_points=[
                "Current enterprise solutions are fragmented, legacy, and cost-prohibitive",
                "87% of operators report critical loss of operational velocity",
                "Unmet demand for consolidated, AI-augmented workflow systems"
            ],
            visual_suggestion="Split comparison: Legacy fragmentation vs. Unified platform architecture.",
            speaker_notes="Highlight the macro shift: enterprise customers are consolidating point solutions into unified platforms."
        ),
        SlideContent(
            slide_number=3,
            title="The Solution: Cohesive Product Architecture",
            subtitle="Intelligent, Modular, Multi-Modal",
            bullet_points=[
                "Unified single-pane workspace for all executive deliverables",
                "Autonomous context chaining between strategy, deck, and financials",
                "Enterprise security, role-based controls, and zero data leakage"
            ],
            visual_suggestion="Product architecture schematic illustrating core services and database layers.",
            speaker_notes="Walk through how Lumine eliminates tool-switching friction, reducing deliverable cycle time from weeks to minutes."
        ),
        SlideContent(
            slide_number=4,
            title="Unit Economics & Financial Projections",
            subtitle="Targeting $10M ARR within 24 Months",
            bullet_points=[
                "Year 1 Target: $2.4M ARR with 84% Gross Margin",
                "Year 2 Target: $7.8M ARR with Net Dollar Retention (NDR) > 132%",
                "Customer Acquisition Cost (CAC) Payback < 5.2 months"
            ],
            visual_suggestion="3-bar financial growth trajectory alongside unit economics KPI cards.",
            speaker_notes="Emphasize our capital efficiency. Our gross margin structure allows sustained organic reinvestment into R&D."
        ),
        SlideContent(
            slide_number=5,
            title="Competitive Moat & Defensibility",
            subtitle="Why Incumbents Cannot Replicate",
            bullet_points=[
                "Proprietary workflow graph connecting cross-tool business context",
                "Deep multi-locale native support across 10 international markets",
                "Low switching costs for users, exceptionally high retention for organizations"
            ],
            visual_suggestion="2x2 positioning matrix showing Lumine in the upper-right quadrant.",
            speaker_notes="Address potential competitor moves. Our unified data graph creates deep network effects that point-tools cannot bridge."
        ),
        SlideContent(
            slide_number=6,
            title="Strategic Roadmap & Capital Allocation",
            subtitle="Next 180 Days Milestones",
            bullet_points=[
                "Q1: Global rollout of 10-language internationalized platform",
                "Q2: Enterprise API release & ERP data connector ecosystem",
                "Q3: Multi-tenant workspace governance & collaborative editing"
            ],
            visual_suggestion="Milestone timeline spanning Q1 through Q4.",
            speaker_notes="Close with a clear call to action. Summarize next steps and open the floor for questions."
        )
    ]
    
    return AIPresentationResponse(
        topic=topic,
        deck_type=deck_type,
        slides=slides[:slide_count],
        theme_accent="#2563EB",
        is_demo_output=True
    )

def generate_spreadsheet_demo(title: str, scenario_type: str, prompt: str, target_language: str = "en") -> AISpreadsheetResponse:
    sheet1 = SpreadsheetSheet(
        sheet_name="Executive Summary",
        headers=["Financial Metric", "Year 1 (USD)", "Year 2 (USD)", "Year 3 (USD)", "YoY Growth"],
        rows=[
            ["Annual Recurring Revenue (ARR)", 1450000, 3950000, 8400000, "112%"],
            ["Cost of Goods Sold (COGS)", 232000, 592500, 1176000, "98%"],
            ["Gross Profit", 1218000, 3357500, 7224000, "115%"],
            ["Sales & Marketing (S&M)", 450000, 1150000, 2200000, "91%"],
            ["Research & Development (R&D)", 380000, 820000, 1500000, "83%"],
            ["General & Administrative (G&A)", 180000, 310000, 550000, "77%"],
            ["EBITDA Operating Income", 208000, 1077500, 2974000, "176%"],
            ["Gross Margin %", "84.0%", "85.0%", "86.0%", "+100 bps"]
        ],
        summary_metrics={
            "Total 3-Yr Revenue": "$13.8M",
            "Avg Gross Margin": "85.0%",
            "Yr 3 EBITDA": "$2.97M",
            "Target Rule of 40 Score": "68%"
        }
    )
    
    sheet2 = SpreadsheetSheet(
        sheet_name="Headcount & OpEx Plan",
        headers=["Department", "Q1 Headcount", "Q2 Headcount", "Q3 Headcount", "Q4 Headcount", "Annual Budget"],
        rows=[
            ["Engineering & AI Systems", 6, 9, 14, 18, 1420000],
            ["Product & UI/UX Design", 2, 3, 4, 5, 450000],
            ["Sales & Account Executives", 3, 5, 8, 12, 980000],
            ["Customer Success & Support", 2, 3, 5, 8, 480000],
            ["Operations & Legal", 1, 2, 2, 3, 290000]
        ],
        summary_metrics={
            "Total FTEs by EOY": 46,
            "Total Payroll & Benefits": "$3,620,000"
        }
    )

    return AISpreadsheetResponse(
        title=title,
        scenario_type=scenario_type,
        sheets=[sheet1, sheet2],
        analysis_narrative=f"Financial projection synthesized for '{title}'. Highlights robust gross margins (85%) and rapid EBITDA expansion by Year 2.",
        assumptions=[
            "Blended monthly churn budgeted at conservative 1.4%",
            "Blended CAC is estimated at $1,250 with 4.8 month payback",
            "Headcount salary averages aligned with Tier 1 engineering standards"
        ],
        is_demo_output=True
    )

def generate_diagram_demo(title: str, diagram_type: str, prompt: str, target_language: str = "en") -> AIDiagramResponse:
    if diagram_type == "architecture":
        code = """flowchart TD
    subgraph ClientLayer["Client & Access Layer"]
        Web[Next.js 14 Web App]
        Mobile[Mobile & Tablet Viewport]
        AuthGuard[JWT Auth & RBAC Interceptor]
    end

    subgraph APIGateway["Application Core (FastAPI)"]
        Router[Task Classifier & Router]
        Entitlement[Entitlement & Quotas Engine]
        WorkflowMgr[Workflow Orchestrator]
    end

    subgraph IntelligenceLayer["Lumine AI Systems"]
        Gemini[Google Gemini API]
        DemoEngine[Deterministic Fallback Engine]
        Validator[Pydantic Schema Validator]
    end

    subgraph SynthesisLayer["Deliverable Synthesizers"]
        DocxService[python-docx Engine]
        PptxService[python-pptx Vector Slide Engine]
        XlsxService[openpyxl Financial Model Engine]
        PdfService[ReportLab Typography Engine]
    end

    subgraph StorageLayer["Data & Persistence"]
        DB[(PostgreSQL / SQLite Database)]
        Blob[Object File Vault]
    end

    Web --> AuthGuard
    Mobile --> AuthGuard
    AuthGuard --> Router
    Router --> Entitlement
    Entitlement --> WorkflowMgr
    WorkflowMgr --> Gemini
    WorkflowMgr --> DemoEngine
    Gemini --> Validator
    DemoEngine --> Validator
    Validator --> SynthesisLayer
    SynthesisLayer --> Blob
    WorkflowMgr --> DB
"""
    elif diagram_type == "orgchart":
        code = """graph TD
    CEO["Chief Executive Officer"]
    CPO["Chief Product Officer"]
    CTO["Chief Technology Officer"]
    CFO["Chief Financial Officer"]
    
    CEO --> CPO
    CEO --> CTO
    CEO --> CFO

    CPO --> UX["Principal UI/UX Designer"]
    CPO --> PM["Head of Product Strategy"]
    
    CTO --> AI["AI Systems Architect"]
    CTO --> FE["Senior Frontend Lead"]
    CTO --> BE["Senior Backend Lead"]
    
    CFO --> Fin["Financial Controller"]
    CFO --> Rev["RevOps Lead"]
"""
    else: # Default Flowchart
        code = """flowchart TD
    Start([User Initiates Task]) --> Classify{Intent Classification}
    Classify -->|Document Plan| DocBranch[Formulate Document Strategy]
    Classify -->|Presentation| DeckBranch[Build Slide Architecture]
    Classify -->|Financial Model| DataBranch[Compute Ledger & Projections]
    Classify -->|Diagram| DiagramBranch[Synthesize Topology]

    DocBranch --> EntitlementCheck{Check Subscription Quota}
    DeckBranch --> EntitlementCheck
    DataBranch --> EntitlementCheck
    DiagramBranch --> EntitlementCheck

    EntitlementCheck -->|Quota OK| AIProcessing[AI Schema Synthesis]
    EntitlementCheck -->|Exceeded| UpgradePrompt[Prompt Tier Upgrade]

    AIProcessing --> Validation[Pydantic Schema Validation]
    Validation --> OutputSynth[Generate Native .docx/.pptx/.xlsx/.pdf]
    OutputSynth --> DeliverableReady([Production Deliverable Ready])
"""

    return AIDiagramResponse(
        title=title,
        diagram_type=diagram_type,
        mermaid_code=code,
        explanation=f"Generated high-clarity {diagram_type} diagram illustrating strategic and operational relationships.",
        is_demo_output=True
    )

def analyze_spreadsheet_demo(question: str = "", target_language: str = "en") -> AnalyzeSpreadsheetResponse:
    return AnalyzeSpreadsheetResponse(
        dataset_name="Quarterly Financials & Revenue Performance.csv",
        row_count=1420,
        column_count=8,
        columns=["Transaction_ID", "Date", "Region", "Product_Line", "Units_Sold", "Unit_Price", "Total_Revenue", "Customer_Tier"],
        summary_insights=[
            "Total cumulative volume of $4,892,400 recorded across 1,420 transactions.",
            "Enterprise Tier accounts for 68.4% of total gross revenue while representing only 22% of total transaction volume.",
            "Q3 demonstrated a 28% quarter-over-quarter surge in European sales velocity.",
            "Average Order Value (AOV) stands at $3,445 with an upper-quartile of $7,820."
        ],
        detected_anomalies=[
            "Found 4 negative or zero unit values in row batch #310-#314 (flagged as transaction reversal test cases).",
            "Weekend sales in APAC show statistical variance 3.8x above standard deviation on July 14."
        ],
        recommended_actions=[
            "Shift marketing capital toward the European Enterprise segment to capitalize on elevated momentum.",
            "Implement automated input validation on transaction reversal workflows.",
            "Offer annual prepay discounts to Enterprise Tier customers to accelerate cash-flow intake."
        ],
        chart_suggestions=[
            {"type": "bar", "title": "Revenue by Product Line", "data": {"SaaS Core": 2800000, "Enterprise Add-ons": 1400000, "Consulting": 692400}},
            {"type": "pie", "title": "Customer Tier Split", "data": {"Enterprise": 68, "Mid-Market": 22, "Starter": 10}}
        ],
        is_demo_output=True
    )
