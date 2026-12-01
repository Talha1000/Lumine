import time
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.user import User
from app.models.task import AITask
from app.models.document import Document
from app.models.project import Project
from app.models.workspace import Workspace
from app.schemas.ai import (
    AIClassifyRequest, AIClassifyResponse,
    AIDocumentRequest, AIDocumentResponse,
    AIPresentationRequest, AIPresentationResponse,
    AISpreadsheetRequest, AISpreadsheetResponse,
    AIDiagramRequest, AIDiagramResponse,
    AnalyzeSpreadsheetRequest, AnalyzeSpreadsheetResponse
)
from app.services.auth_service import get_current_user_optional
from app.services.billing_service import check_user_entitlement, consume_credits
from app.services.gemini_provider import ai_provider
from app.runtime.credentials import bind_request_credentials

router = APIRouter(
    prefix="/ai",
    tags=["AI Solutions"],
    dependencies=[Depends(bind_request_credentials)],
)


async def _assert_project_owned(project_id: Optional[str], user: Optional[User], db: AsyncSession) -> None:
    if project_id and user:
        res = await db.execute(
            select(Project).join(Workspace).where(Project.id == project_id, Workspace.owner_id == user.id)
        )
        if not res.scalar_one_or_none():
            raise HTTPException(status_code=403, detail="Unauthorized project reference.")

@router.post("/classify", response_model=AIClassifyResponse)
async def classify_intent(
    payload: AIClassifyRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    start_time = time.time()
    result = await ai_provider.classify_intent(payload.prompt, payload.target_language)
    
    if current_user:
        task = AITask(
            user_id=current_user.id,
            task_type="classify",
            status="completed",
            input_payload=payload.dict(),
            output_result=result.dict(),
            execution_time_seconds=round(time.time() - start_time, 3),
            is_demo_mode=False
        )
        db.add(task)
        await db.commit()

    return result

@router.post("/generate/document", response_model=AIDocumentResponse)
async def generate_document(
    payload: AIDocumentRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    start_time = time.time()
    credit_cost = 2
    
    if current_user:
        await check_user_entitlement(current_user.id, action_type="document_generation", cost_credits=credit_cost, db=db)
        await _assert_project_owned(payload.project_id, current_user, db)

    result = await ai_provider.generate_document(
        title=payload.title,
        doc_type=payload.document_type,
        prompt=payload.prompt,
        target_language=payload.target_language
    )

    if current_user:
        await consume_credits(
            user_id=current_user.id,
            action_type="document_generation",
            cost_credits=credit_cost,
            meta_info={"title": payload.title, "doc_type": payload.document_type},
            db=db
        )

        task = AITask(
            user_id=current_user.id,
            project_id=payload.project_id,
            task_type="document",
            status="completed",
            input_payload=payload.dict(),
            output_result=result.dict(),
            execution_time_seconds=round(time.time() - start_time, 3),
            is_demo_mode=result.is_demo_output
        )
        db.add(task)

        # If a project_id was provided, save the document into the project
        if payload.project_id:
            doc_record = Document(
                project_id=payload.project_id,
                title=payload.title,
                doc_type="document",
                content_markdown=result.markdown_content,
                structured_content=result.dict(),
                generation_language=payload.target_language,
                is_demo_output=result.is_demo_output
            )
            db.add(doc_record)

        await db.commit()

    return result

@router.post("/generate/presentation", response_model=AIPresentationResponse)
async def generate_presentation(
    payload: AIPresentationRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    start_time = time.time()
    credit_cost = 3
    
    if current_user:
        await check_user_entitlement(current_user.id, action_type="presentation_generation", cost_credits=credit_cost, db=db)
        await _assert_project_owned(payload.project_id, current_user, db)

    result = await ai_provider.generate_presentation(
        topic=payload.topic,
        deck_type=payload.deck_type,
        slide_count=payload.slide_count,
        target_language=payload.target_language
    )

    if current_user:
        await consume_credits(
            user_id=current_user.id,
            action_type="presentation_generation",
            cost_credits=credit_cost,
            meta_info={"topic": payload.topic, "deck_type": payload.deck_type},
            db=db
        )

        task = AITask(
            user_id=current_user.id,
            project_id=payload.project_id,
            task_type="presentation",
            status="completed",
            input_payload=payload.dict(),
            output_result=result.dict(),
            execution_time_seconds=round(time.time() - start_time, 3),
            is_demo_mode=result.is_demo_output
        )
        db.add(task)

        if payload.project_id:
            doc_record = Document(
                project_id=payload.project_id,
                title=f"Deck: {payload.topic}",
                doc_type="presentation",
                content_markdown=f"# {payload.topic}\n\n{len(result.slides)} slides generated.",
                structured_content=result.dict(),
                generation_language=payload.target_language,
                is_demo_output=result.is_demo_output
            )
            db.add(doc_record)

        await db.commit()

    return result

@router.post("/generate/spreadsheet", response_model=AISpreadsheetResponse)
async def generate_spreadsheet(
    payload: AISpreadsheetRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    start_time = time.time()
    credit_cost = 3

    if current_user:
        await check_user_entitlement(current_user.id, action_type="spreadsheet_generation", cost_credits=credit_cost, db=db)
        await _assert_project_owned(payload.project_id, current_user, db)

    result = await ai_provider.generate_spreadsheet(
        title=payload.title,
        scenario_type=payload.scenario_type,
        prompt=payload.prompt,
        target_language=payload.target_language
    )

    if current_user:
        await consume_credits(
            user_id=current_user.id,
            action_type="spreadsheet_generation",
            cost_credits=credit_cost,
            meta_info={"title": payload.title, "scenario_type": payload.scenario_type},
            db=db
        )

        task = AITask(
            user_id=current_user.id,
            project_id=payload.project_id,
            task_type="spreadsheet",
            status="completed",
            input_payload=payload.dict(),
            output_result=result.dict(),
            execution_time_seconds=round(time.time() - start_time, 3),
            is_demo_mode=result.is_demo_output
        )
        db.add(task)

        if payload.project_id:
            doc_record = Document(
                project_id=payload.project_id,
                title=payload.title,
                doc_type="spreadsheet",
                content_markdown=f"# {payload.title}\n\nFinancial scenario model: {payload.scenario_type}",
                structured_content=result.dict(),
                generation_language=payload.target_language,
                is_demo_output=result.is_demo_output
            )
            db.add(doc_record)

        await db.commit()

    return result

@router.post("/generate/diagram", response_model=AIDiagramResponse)
async def generate_diagram(
    payload: AIDiagramRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    start_time = time.time()
    credit_cost = 1

    if current_user:
        await check_user_entitlement(current_user.id, action_type="diagram_generation", cost_credits=credit_cost, db=db)
        await _assert_project_owned(payload.project_id, current_user, db)

    result = await ai_provider.generate_diagram(
        title=payload.title,
        diagram_type=payload.diagram_type,
        prompt=payload.prompt,
        target_language=payload.target_language
    )

    if current_user:
        await consume_credits(
            user_id=current_user.id,
            action_type="diagram_generation",
            cost_credits=credit_cost,
            meta_info={"title": payload.title, "diagram_type": payload.diagram_type},
            db=db
        )

        task = AITask(
            user_id=current_user.id,
            project_id=payload.project_id,
            task_type="diagram",
            status="completed",
            input_payload=payload.dict(),
            output_result=result.dict(),
            execution_time_seconds=round(time.time() - start_time, 3),
            is_demo_mode=result.is_demo_output
        )
        db.add(task)

        if payload.project_id:
            doc_record = Document(
                project_id=payload.project_id,
                title=f"Diagram: {payload.title}",
                doc_type="diagram",
                content_markdown=f"```mermaid\n{result.mermaid_code}\n```",
                structured_content=result.dict(),
                generation_language=payload.target_language,
                is_demo_output=result.is_demo_output
            )
            db.add(doc_record)

        await db.commit()

    return result

@router.post("/analyze/spreadsheet", response_model=AnalyzeSpreadsheetResponse)
async def analyze_spreadsheet(
    payload: AnalyzeSpreadsheetRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    start_time = time.time()
    credit_cost = 2

    if current_user:
        await check_user_entitlement(current_user.id, action_type="spreadsheet_analysis", cost_credits=credit_cost, db=db)

    # Decode CSV from raw text or base64
    import base64
    from app.services.data_analysis import data_engine

    csv_text = payload.csv_raw_text
    if not csv_text and payload.file_content_base64:
        try:
            csv_text = base64.b64decode(payload.file_content_base64).decode("utf-8", errors="replace")
        except Exception:
            csv_text = None

    result = data_engine.analyze_csv(
        csv_text=csv_text,
        question=payload.question or "",
        target_language=payload.target_language
    )

    if current_user:
        await consume_credits(
            user_id=current_user.id,
            action_type="spreadsheet_analysis",
            cost_credits=credit_cost,
            meta_info={"analysis": "Quarterly Financials & Revenue Performance"},
            db=db
        )

        task = AITask(
            user_id=current_user.id,
            task_type="spreadsheet_analysis",
            status="completed",
            input_payload={"question": payload.question},
            output_result=result.dict(),
            execution_time_seconds=round(time.time() - start_time, 3),
            is_demo_mode=result.is_demo_output
        )
        db.add(task)
        await db.commit()

    return result
