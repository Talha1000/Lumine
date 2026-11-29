from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class AIClassifyRequest(BaseModel):
    prompt: str
    target_language: str = "en"

class AIClassifyResponse(BaseModel):
    detected_intent: str
    recommended_tool: str
    tool_category: str
    suggested_title: str
    confidence_score: float
    reasoning: str
    parameter_suggestions: Dict[str, Any] = Field(default_factory=dict)

# Structured Document Schemas
class DocumentSection(BaseModel):
    heading: str
    content: str
    key_points: List[str] = Field(default_factory=list)

class AIDocumentRequest(BaseModel):
    project_id: Optional[str] = None
    title: str
    document_type: str = "business_proposal" # proposal, plan, contract, report, sop, resume
    prompt: str
    target_audience: Optional[str] = "Stakeholders"
    tone: Optional[str] = "Professional"
    target_language: str = "en"

class AIDocumentResponse(BaseModel):
    title: str
    document_type: str
    executive_summary: str
    sections: List[DocumentSection]
    assumptions_and_disclaimers: str
    markdown_content: str
    is_demo_output: bool = False

# Structured Presentation Schemas
class SlideContent(BaseModel):
    slide_number: int
    title: str
    subtitle: Optional[str] = None
    bullet_points: List[str] = Field(default_factory=list)
    visual_suggestion: Optional[str] = None
    speaker_notes: Optional[str] = None

class AIPresentationRequest(BaseModel):
    project_id: Optional[str] = None
    topic: str
    deck_type: str = "pitch_deck" # pitch_deck, board_meeting, sales_deck, project_overview
    slide_count: int = 6
    target_audience: Optional[str] = "Investors"
    target_language: str = "en"

class AIPresentationResponse(BaseModel):
    topic: str
    deck_type: str
    slides: List[SlideContent]
    theme_accent: str = "#2563EB"
    is_demo_output: bool = False

# Structured Spreadsheet Schemas
class SpreadsheetRow(BaseModel):
    cells: List[Any]

class SpreadsheetSheet(BaseModel):
    sheet_name: str
    headers: List[str]
    rows: List[List[Any]]
    summary_metrics: Dict[str, Any] = Field(default_factory=dict)

class AISpreadsheetRequest(BaseModel):
    project_id: Optional[str] = None
    title: str
    scenario_type: str = "financial_projection" # financial_projection, budget_plan, kpi_tracker, sales_forecast
    prompt: str
    target_language: str = "en"

class AISpreadsheetResponse(BaseModel):
    title: str
    scenario_type: str
    sheets: List[SpreadsheetSheet]
    analysis_narrative: str
    assumptions: List[str]
    is_demo_output: bool = False

# Structured Diagram Schemas
class AIDiagramRequest(BaseModel):
    project_id: Optional[str] = None
    title: str
    diagram_type: str = "flowchart" # flowchart, sequence, architecture, mindmap, orgchart
    prompt: str
    target_language: str = "en"

class AIDiagramResponse(BaseModel):
    title: str
    diagram_type: str
    mermaid_code: str
    explanation: str
    is_demo_output: bool = False

# Spreadsheet Analysis Ingestion Schemas
class AnalyzeSpreadsheetRequest(BaseModel):
    file_content_base64: Optional[str] = None
    csv_raw_text: Optional[str] = None
    question: Optional[str] = "Provide executive summary, statistical distributions, outliers, and tactical recommendations."
    target_language: str = "en"

class AnalyzeSpreadsheetResponse(BaseModel):
    dataset_name: str
    row_count: int
    column_count: int
    columns: List[str]
    summary_insights: List[str]
    detected_anomalies: List[str]
    recommended_actions: List[str]
    chart_suggestions: List[Dict[str, Any]] = Field(default_factory=list)
    is_demo_output: bool = False
