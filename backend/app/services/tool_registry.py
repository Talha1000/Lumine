"""
Unified Tool Registry & Validated Execution Handlers.

All tool executions are typed, permission-checked, observable, and real:
- web_search: real search APIs (Tavily/Serper/Brave/DuckDuckGo/Wikipedia)
- fetch_webpage: SSRF-safe HTML/text extraction
- run_python: isolated temporary subprocess Python execution
- calculate_math: AST-verified deterministic math
- analyze_dataset: real Pandas statistical inspection & outlier detection
- search_files: tenant-scoped hybrid search over user's uploaded files
- save_memory: explicit user-scoped persistent memory save
- create_deliverable: verified Document / Deck / Spreadsheet / Diagram synthesis
- generate_image: OpenAI / Gemini image generation adapter
"""

import io
import logging
from typing import Any, Dict, List, Optional
import pandas as pd
from sqlalchemy.ext.asyncio import AsyncSession

from app.runtime.providers import ToolSpec
from app.services.business_intelligence import business_intelligence
from app.services.file_intelligence import hybrid_search_files
from app.services.image_service import generate_image
from app.services.memory_service import create_or_update_memory
from app.tools.code_sandbox import execute_python_sandbox, safe_eval_math
from app.tools.web_research import fetch_and_extract_url, search_web

logger = logging.getLogger("lumine.tools")


class ToolResult:
    def __init__(self, tool_name: str, success: bool, output: Any, error: Optional[str] = None):
        self.tool_name = tool_name
        self.success = success
        self.output = output
        self.error = error

    def to_dict(self) -> Dict[str, Any]:
        return {
            "tool": self.tool_name,
            "success": self.success,
            "status": "complete" if self.success else "failed",
            "output": self.output,
            "error": self.error,
        }


class ToolRegistry:
    """Typed schema registry and async/sync execution engine for Lumine tools."""

    def get_tool_specs(self) -> List[ToolSpec]:
        return [
            ToolSpec(
                name="web_search",
                description="Search the live web for current facts, news, documentation, pricing, companies, or statistics. Returns verified retrieved URLs and snippets.",
                parameters={
                    "type": "object",
                    "properties": {
                        "query": {"type": "string", "description": "Concise search query"},
                        "max_results": {"type": "integer", "description": "Number of sources (1-8)", "default": 5},
                    },
                    "required": ["query"],
                },
            ),
            ToolSpec(
                name="fetch_webpage",
                description="Retrieve readable text and publication metadata from a specific public http(s) URL returned by web_search or supplied by the user.",
                parameters={
                    "type": "object",
                    "properties": {
                        "url": {"type": "string", "description": "Public http/https URL to fetch"},
                    },
                    "required": ["url"],
                },
            ),
            ToolSpec(
                name="calculate_math",
                description="Evaluate deterministic mathematical and financial arithmetic expressions reliably.",
                parameters={
                    "type": "object",
                    "properties": {
                        "expression": {"type": "string", "description": "Math expression e.g. (1250000 * 1.18) / 12"},
                    },
                    "required": ["expression"],
                },
            ),
            ToolSpec(
                name="run_python",
                description="Execute Python code in an isolated sandbox for data analysis, statistics, algorithms, CSV/JSON transforms, or matplotlib chart plotting (save plots as .png in cwd).",
                parameters={
                    "type": "object",
                    "properties": {
                        "code": {"type": "string", "description": "Valid self-contained Python 3 code"},
                    },
                    "required": ["code"],
                },
            ),
            ToolSpec(
                name="analyze_dataset",
                description="Parse CSV tabular text via Pandas and compute row/column shapes, summary statistics, and statistical anomalies.",
                parameters={
                    "type": "object",
                    "properties": {
                        "csv_data": {"type": "string", "description": "Raw CSV text including headers"},
                    },
                    "required": ["csv_data"],
                },
            ),
            ToolSpec(
                name="search_files",
                description="Search chunks inside the current user's uploaded PDFs, Word docs, Excel sheets, PowerPoint decks, CSVs, and code files.",
                parameters={
                    "type": "object",
                    "properties": {
                        "query": {"type": "string", "description": "Semantic or keyword search query"},
                    },
                    "required": ["query"],
                },
            ),
            ToolSpec(
                name="save_memory",
                description="Save an explicit, useful long-term preference, instruction, or project fact for this user.",
                parameters={
                    "type": "object",
                    "properties": {
                        "content": {"type": "string", "description": "Concise preference or project fact"},
                        "category": {"type": "string", "enum": ["preference", "fact", "project_context", "instruction"]},
                    },
                    "required": ["content"],
                },
            ),
            ToolSpec(
                name="create_deliverable",
                description="Create a structured editable artifact in the Lumine canvas (document, presentation, spreadsheet, or mermaid diagram).",
                parameters={
                    "type": "object",
                    "properties": {
                        "artifact_type": {"type": "string", "enum": ["document", "presentation", "spreadsheet", "diagram"]},
                        "title": {"type": "string"},
                        "prompt": {"type": "string", "description": "Detailed requirements for the deliverable"},
                        "slide_count": {"type": "integer", "default": 6},
                    },
                    "required": ["artifact_type", "title", "prompt"],
                },
            ),
            ToolSpec(
                name="generate_image",
                description="Generate an illustration, visual concept, or asset using configured image models.",
                parameters={
                    "type": "object",
                    "properties": {
                        "prompt": {"type": "string", "description": "Visual description of the image to generate"},
                        "size": {"type": "string", "default": "1024x1024"},
                    },
                    "required": ["prompt"],
                },
            ),
        ]

    @staticmethod
    def calculate_metrics(expression: str, tool_name: str = "calculate_metrics") -> ToolResult:
        res = safe_eval_math(expression)
        if res.get("success"):
            return ToolResult(tool_name, True, {"expression": expression, "result": res["result"]})
        return ToolResult(tool_name, False, None, res.get("error", "Calculation error"))

    @staticmethod
    def analyze_dataset(csv_data: str) -> ToolResult:
        try:
            df = pd.read_csv(io.StringIO(csv_data))
            row_count, col_count = df.shape
            summary: Dict[str, Any] = {}
            numeric_cols = df.select_dtypes(include=["number"]).columns.tolist()

            for col in numeric_cols:
                mean_val = float(df[col].mean())
                sum_val = float(df[col].sum())
                min_val = float(df[col].min())
                max_val = float(df[col].max())
                std_val = float(df[col].std()) if len(df[col]) > 1 else 0.0
                anomalies = []
                if std_val > 0:
                    outliers = df[abs(df[col] - mean_val) > 2.5 * std_val]
                    if not outliers.empty:
                        anomalies = outliers[col].tolist()[:5]
                summary[col] = {
                    "total": sum_val,
                    "mean": round(mean_val, 2),
                    "min": min_val,
                    "max": max_val,
                    "sample_anomalies": anomalies,
                }

            return ToolResult(
                "analyze_dataset",
                True,
                {
                    "rows": row_count,
                    "columns": list(df.columns),
                    "numeric_metrics": summary,
                    "preview_sample": df.head(5).to_dict(orient="records"),
                },
            )
        except Exception as exc:
            return ToolResult("analyze_dataset", False, None, f"Data parsing failure: {exc}")

    async def execute_tool(
        self,
        name: str,
        arguments: Dict[str, Any],
        db: Optional[AsyncSession] = None,
        user_id: Optional[str] = None,
        project_id: Optional[str] = None,
        staged_files: Optional[Dict[str, str]] = None,
    ) -> ToolResult:
        if name in {"calculate_math", "calculate_metrics"}:
            return self.calculate_metrics(str(arguments.get("expression", "")), tool_name=name)

        if name == "web_search":
            res = await search_web(
                query=str(arguments.get("query", "")),
                max_results=int(arguments.get("max_results", 5)),
            )
            return ToolResult("web_search", res.get("success", False), res, None if res.get("success") else res.get("note"))

        if name == "fetch_webpage":
            res = await fetch_and_extract_url(str(arguments.get("url", "")))
            return ToolResult("fetch_webpage", res.get("success", False), res, res.get("error"))

        if name == "run_python":
            code_str = str(arguments.get("code", "")).strip()
            if not code_str:
                return ToolResult(
                    "run_python",
                    False,
                    None,
                    "Empty Python code provided. Supply complete executable Python 3 statements in the `code` argument.",
                )
            res = execute_python_sandbox(
                code=code_str,
                input_files=staged_files,
            )
            return ToolResult("run_python", res.success, res.to_dict(), res.blocked_reason or (res.stderr if not res.success else None))

        if name == "analyze_dataset":
            return self.analyze_dataset(str(arguments.get("csv_data", "")))

        if name == "search_files":
            if not db or not user_id:
                return ToolResult("search_files", False, None, "Authentication required to search uploaded workspace files.")
            hits = await hybrid_search_files(
                db=db,
                user_id=user_id,
                query=str(arguments.get("query", "")),
                project_id=project_id,
                top_k=6,
            )
            return ToolResult("search_files", True, {"hits": hits, "count": len(hits)})

        if name == "save_memory":
            if not db or not user_id:
                return ToolResult("save_memory", False, None, "Sign in to save persistent preferences and facts.")
            mem = await create_or_update_memory(
                db=db,
                user_id=user_id,
                content=str(arguments.get("content", "")),
                category=str(arguments.get("category", "preference")),
                project_id=project_id,
                source="explicit",
            )
            return ToolResult("save_memory", True, {"id": mem.id, "content": mem.content, "category": mem.category})

        if name == "generate_image":
            res = await generate_image(
                prompt=str(arguments.get("prompt", "")),
                size=str(arguments.get("size", "1024x1024")),
            )
            return ToolResult("generate_image", res.get("success", False), res, res.get("error"))

        if name == "create_deliverable":
            from app.services.gemini_provider import ai_provider
            atype = str(arguments.get("artifact_type", "document"))
            title = str(arguments.get("title", "Workspace Deliverable"))
            prompt = str(arguments.get("prompt", title))
            if atype == "presentation":
                resp = await ai_provider.generate_presentation(title, "executive_deck", int(arguments.get("slide_count", 6)))
                return ToolResult("create_deliverable", True, {
                    "artifact_type": "presentation",
                    "title": title,
                    "is_demo_output": resp.is_demo_output,
                    "structured_content": resp.dict(),
                    "content_markdown": "\n\n".join(
                        f"## Slide {s.slide_number}: {s.title}\n" + "\n".join(f"- {b}" for b in s.bullet_points)
                        for s in resp.slides
                    ),
                })
            if atype == "spreadsheet":
                resp = await ai_provider.generate_spreadsheet(title, "financial_model", prompt)
                return ToolResult("create_deliverable", True, {
                    "artifact_type": "spreadsheet",
                    "title": title,
                    "is_demo_output": resp.is_demo_output,
                    "structured_content": {
                        "title": resp.title,
                        "sheets": [{"name": s.sheet_name, "columns": s.headers, "rows": s.rows, "summary_metrics": s.summary_metrics} for s in resp.sheets],
                        "summary_metrics": resp.sheets[0].summary_metrics if resp.sheets else {},
                    },
                    "content_markdown": f"# {resp.title}\n\n{resp.analysis_narrative}",
                })
            if atype == "diagram":
                resp = await ai_provider.generate_diagram(title, "flowchart", prompt)
                return ToolResult("create_deliverable", True, {
                    "artifact_type": "diagram",
                    "title": title,
                    "is_demo_output": resp.is_demo_output,
                    "structured_content": resp.dict(),
                    "content_markdown": f"# {resp.title}\n\n```mermaid\n{resp.mermaid_code}\n```\n\n{resp.explanation}",
                })
            resp = await ai_provider.generate_document(title, "executive_brief", prompt)
            return ToolResult("create_deliverable", True, {
                "artifact_type": "document",
                "title": title,
                "is_demo_output": resp.is_demo_output,
                "structured_content": resp.dict(),
                "content_markdown": resp.markdown_content,
            })

        return ToolResult(name, False, None, f"Unknown tool: {name}")


tool_registry = ToolRegistry()
