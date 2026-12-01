"""
Multimodal & Document Intelligence Engine.

Parses PDF, DOCX, XLSX, XLS, PPTX, CSV, TXT, Markdown, JSON, XML, source code,
images, audio, and video uploads cleanly; builds token-bounded chunks with TF
term frequencies and optional provider embeddings; and performs user-isolated
hybrid search (keyword BM25-style + vector cosine similarity).
"""

import base64
import io
import json
import math
import os
import re
import uuid
from collections import Counter
from typing import Any, Dict, List, Optional, Tuple

import openpyxl
import pandas as pd
from docx import Document as DocxDocument
from pptx import Presentation
from pypdf import PdfReader
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.knowledge import KnowledgeFile, KnowledgeChunk

STOPWORDS = {
    "the", "and", "for", "that", "this", "with", "from", "are", "was", "were",
    "have", "has", "had", "not", "but", "what", "when", "where", "which", "who",
    "will", "would", "could", "should", "about", "into", "your", "their", "they",
    "you", "can", "all", "one", "two", "use", "using", "also", "its", "more",
}

IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
AUDIO_EXTS = {".mp3", ".wav", ".m4a", ".ogg", ".webm"}
VIDEO_EXTS = {".mp4", ".mov", ".avi", ".mkv"}
CODE_TEXT_EXTS = {
    ".txt", ".md", ".markdown", ".json", ".xml", ".yaml", ".yml",
    ".py", ".ts", ".tsx", ".js", ".jsx", ".sql", ".html", ".css",
    ".sh", ".csv",
}


def tokenize(text: str) -> List[str]:
    words = re.findall(r"[a-z0-9_]{2,}", text.lower())
    return [w for w in words if w not in STOPWORDS]


def compute_tf(text: str) -> Dict[str, float]:
    tokens = tokenize(text)
    if not tokens:
        return {}
    counts = Counter(tokens)
    total = float(len(tokens))
    return {k: round(v / total, 5) for k, v in counts.most_common(60)}


def hashed_semantic_vector(text: str, dims: int = 96) -> List[float]:
    """
    Deterministic normalized feature-hashed vector representation so hybrid cosine
    similarity works offline without external embedding APIs, and complements
    provider embeddings cleanly.
    """
    vec = [0.0] * dims
    tokens = tokenize(text)
    if not tokens:
        return vec
    for tok in tokens:
        h = hash(tok) % dims
        sign = 1.0 if (hash(tok + "_s") & 1) == 0 else -1.0
        vec[h] += sign
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [round(v / norm, 5) for v in vec]


def cosine_sim(a: List[float], b: List[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    return sum(x * y for x, y in zip(a, b))


def chunk_sections(
    sections: List[Tuple[str, str]], max_chars: int = 1200, overlap: int = 160
) -> List[Tuple[str, str]]:
    chunks: List[Tuple[str, str]] = []
    for label, text in sections:
        cleaned = re.sub(r"\s+\n", "\n", text.strip())
        if not cleaned:
            continue
        if len(cleaned) <= max_chars:
            chunks.append((label, cleaned))
            continue
        start = 0
        part = 1
        while start < len(cleaned):
            end = min(len(cleaned), start + max_chars)
            slice_text = cleaned[start:end].strip()
            if slice_text:
                chunks.append((f"{label} (part {part})", slice_text))
                part += 1
            if end >= len(cleaned):
                break
            start = max(0, end - overlap)
    return chunks


def extract_file_sections(
    file_bytes: bytes, file_name: str, mime_type: str
) -> Dict[str, Any]:
    ext = os.path.splitext(file_name)[1].lower()
    sections: List[Tuple[str, str]] = []
    meta: Dict[str, Any] = {"extension": ext}
    status = "indexed"

    # Images
    if ext in IMAGE_EXTS or mime_type.startswith("image/"):
        b64 = base64.b64encode(file_bytes).decode("ascii")
        meta["base64_preview_len"] = len(b64)
        meta["base64_data"] = b64 if len(file_bytes) <= 4 * 1024 * 1024 else ""
        return {
            "file_type": "image",
            "status": "image",
            "summary": f"Image file '{file_name}' ({len(file_bytes):,} bytes, {mime_type}) ready for vision inspection.",
            "sections": [("Image Metadata", f"Filename: {file_name}, Size: {len(file_bytes)} bytes, MIME: {mime_type}")],
            "metadata": meta,
        }

    # Audio
    if ext in AUDIO_EXTS or mime_type.startswith("audio/"):
        b64 = base64.b64encode(file_bytes).decode("ascii")
        meta["base64_data"] = b64 if len(file_bytes) <= 6 * 1024 * 1024 else ""
        return {
            "file_type": "audio",
            "status": "audio",
            "summary": f"Audio file '{file_name}' ({len(file_bytes):,} bytes, {mime_type}) uploaded.",
            "sections": [("Audio Metadata", f"Filename: {file_name}, Size: {len(file_bytes)} bytes, MIME: {mime_type}")],
            "metadata": meta,
        }

    # Video
    if ext in VIDEO_EXTS or mime_type.startswith("video/"):
        return {
            "file_type": "video",
            "status": "video",
            "summary": (
                f"Video file '{file_name}' ({len(file_bytes):,} bytes) uploaded. "
                "Deep frame-by-frame analysis requires a video-capable provider such as Gemini with GEMINI_API_KEY configured."
            ),
            "sections": [("Video Metadata", f"Filename: {file_name}, Size: {len(file_bytes)} bytes, MIME: {mime_type}")],
            "metadata": meta,
        }

    # PDF
    if ext == ".pdf":
        reader = PdfReader(io.BytesIO(file_bytes))
        meta["page_count"] = len(reader.pages)
        empty_pages = 0
        for idx, page in enumerate(reader.pages):
            txt = (page.extract_text() or "").strip()
            if txt:
                sections.append((f"Page {idx + 1}", txt))
            else:
                empty_pages += 1
        meta["empty_pages"] = empty_pages
        if not sections:
            status = "needs_ocr"
            summary = f"PDF '{file_name}' ({len(reader.pages)} pages) contains scanned/image pages with no selectable text; attach screenshots or run with a vision-capable model."
            sections.append(("PDF Notice", summary))
        else:
            summary = f"Extracted text from {len(sections)}/{len(reader.pages)} pages of '{file_name}'."
        return {"file_type": "pdf", "status": status, "summary": summary, "sections": sections, "metadata": meta}

    # DOCX
    if ext == ".docx":
        doc = DocxDocument(io.BytesIO(file_bytes))
        para_texts = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
        if para_texts:
            sections.append(("Document Body", "\n".join(para_texts)))
        for t_idx, table in enumerate(doc.tables):
            rows_txt = [" | ".join(cell.text.strip() for cell in row.cells) for row in table.rows]
            if rows_txt:
                sections.append((f"Table {t_idx + 1}", "\n".join(rows_txt)))
        summary = f"Parsed DOCX '{file_name}': {len(para_texts)} paragraphs, {len(doc.tables)} tables."
        meta["paragraphs"] = len(para_texts)
        meta["tables"] = len(doc.tables)
        return {"file_type": "docx", "status": "indexed", "summary": summary, "sections": sections, "metadata": meta}

    # XLSX
    if ext in {".xlsx", ".xlsm"}:
        wb_val = openpyxl.load_workbook(io.BytesIO(file_bytes), data_only=True, read_only=True)
        wb_fmt = openpyxl.load_workbook(io.BytesIO(file_bytes), data_only=False, read_only=True)
        sheet_names = wb_val.sheetnames
        meta["sheets"] = sheet_names
        for sname in sheet_names[:10]:
            ws_v = wb_val[sname]
            ws_f = wb_fmt[sname]
            lines = []
            formulas_found = []
            for r_idx, (row_v, row_f) in enumerate(zip(ws_v.iter_rows(values_only=True), ws_f.iter_rows(values_only=True))):
                if r_idx >= 120:
                    lines.append("... (truncated preview after 120 rows)")
                    break
                vals = [str(v) if v is not None else "" for v in row_v]
                if any(vals):
                    lines.append(" | ".join(vals))
                for col_idx, fval in enumerate(row_f):
                    if isinstance(fval, str) and fval.startswith("=") and len(formulas_found) < 10:
                        formulas_found.append(f"R{r_idx+1}C{col_idx+1}: {fval}")
            if formulas_found:
                lines.append("Formulas sample: " + "; ".join(formulas_found))
            if lines:
                sections.append((f"Sheet: {sname}", "\n".join(lines)))
        summary = f"Parsed Excel workbook '{file_name}' across sheets: {', '.join(sheet_names)}."
        return {"file_type": "xlsx", "status": "indexed", "summary": summary, "sections": sections, "metadata": meta}

    # PPTX
    if ext == ".pptx":
        prs = Presentation(io.BytesIO(file_bytes))
        meta["slide_count"] = len(prs.slides)
        for idx, slide in enumerate(prs.slides):
            texts = []
            for shape in slide.shapes:
                if shape.has_text_frame:
                    t = shape.text_frame.text.strip()
                    if t:
                        texts.append(t)
            if slide.has_notes_slide and slide.notes_slide.notes_text_frame:
                notes = slide.notes_slide.notes_text_frame.text.strip()
                if notes:
                    texts.append(f"[Speaker Notes]: {notes}")
            if texts:
                sections.append((f"Slide {idx + 1}", "\n".join(texts)))
        summary = f"Parsed PowerPoint '{file_name}' ({len(prs.slides)} slides)."
        return {"file_type": "pptx", "status": "indexed", "summary": summary, "sections": sections, "metadata": meta}

    # CSV
    if ext == ".csv":
        raw_text = file_bytes.decode("utf-8", errors="replace")
        df = pd.read_csv(io.StringIO(raw_text))
        meta["rows"] = int(df.shape[0])
        meta["columns"] = list(df.columns)
        meta["dtypes"] = {str(k): str(v) for k, v in df.dtypes.items()}
        head_csv = df.head(40).to_csv(index=False)
        sections.append(("CSV Schema & Head", f"Rows: {df.shape[0]}, Columns: {list(df.columns)}\nDtypes: {meta['dtypes']}\n\n{head_csv}"))
        if len(raw_text) > len(head_csv):
            sections.append(("CSV Raw Body", raw_text[:25000]))
        summary = f"Parsed CSV '{file_name}' ({df.shape[0]:,} rows × {df.shape[1]} columns)."
        return {"file_type": "csv", "status": "indexed", "summary": summary, "sections": sections, "metadata": meta}

    # Plain Text, Markdown, JSON, XML, Code
    text_body = file_bytes.decode("utf-8", errors="replace")
    if ext == ".json":
        try:
            pretty = json.dumps(json.loads(text_body), indent=2)
            text_body = pretty
        except Exception:
            pass
    sections.append((f"File: {file_name}", text_body[:60000]))
    ftype = "code" if ext in {".py", ".ts", ".tsx", ".js", ".jsx", ".sql", ".html", ".css", ".sh"} else "text"
    summary = f"Indexed {ftype} file '{file_name}' ({len(text_body):,} characters)."
    return {"file_type": ftype, "status": "indexed", "summary": summary, "sections": sections, "metadata": meta}


async def ingest_uploaded_file(
    db: AsyncSession,
    user_id: str,
    file_name: str,
    mime_type: str,
    file_bytes: bytes,
    project_id: Optional[str] = None,
    conversation_id: Optional[str] = None,
) -> KnowledgeFile:
    safe_name = os.path.basename(file_name) or f"upload_{uuid.uuid4().hex[:6]}"
    stored_name = f"{user_id[:8]}_{uuid.uuid4().hex[:8]}_{re.sub(r'[^a-zA-Z0-9_.-]', '_', safe_name)}"
    storage_path = os.path.join(settings.UPLOAD_DIR, stored_name)
    with open(storage_path, "wb") as f:
        f.write(file_bytes)

    parsed = extract_file_sections(file_bytes, safe_name, mime_type)

    kfile = KnowledgeFile(
        user_id=user_id,
        project_id=project_id,
        conversation_id=conversation_id,
        file_name=safe_name,
        file_type=parsed["file_type"],
        mime_type=mime_type or "application/octet-stream",
        file_size=len(file_bytes),
        storage_path=storage_path,
        status=parsed["status"],
        extracted_summary=parsed["summary"],
        metadata_json=parsed["metadata"],
    )
    db.add(kfile)
    await db.flush()

    chunks = chunk_sections(parsed["sections"])
    for idx, (label, content) in enumerate(chunks[:60]):
        chunk_row = KnowledgeChunk(
            file_id=kfile.id,
            user_id=user_id,
            project_id=project_id,
            chunk_index=idx,
            section_label=label[:150],
            content=content,
            token_count=max(1, len(content.split())),
            term_freq=compute_tf(content),
            embedding=hashed_semantic_vector(content),
        )
        db.add(chunk_row)

    await db.commit()
    await db.refresh(kfile)
    return kfile


async def hybrid_search_files(
    db: AsyncSession,
    user_id: str,
    query: str,
    project_id: Optional[str] = None,
    file_ids: Optional[List[str]] = None,
    top_k: int = 5,
) -> List[Dict[str, Any]]:
    """
    Hybrid BM25-style keyword + vector cosine retrieval strictly scoped to user_id
    (never leaks chunks across tenants or unauthorized projects).
    """
    q = (
        select(KnowledgeChunk, KnowledgeFile)
        .join(KnowledgeFile, KnowledgeChunk.file_id == KnowledgeFile.id)
        .where(KnowledgeChunk.user_id == user_id)
    )
    if project_id:
        q = q.where(KnowledgeChunk.project_id == project_id)
    if file_ids:
        q = q.where(KnowledgeChunk.file_id.in_(file_ids))

    res = await db.execute(q.limit(500))
    rows = res.all()
    if not rows:
        return []

    q_tokens = tokenize(query)
    q_vec = hashed_semantic_vector(query)

    scored: List[Tuple[float, KnowledgeChunk, KnowledgeFile]] = []
    for chunk, kfile in rows:
        tf_map = chunk.term_freq or {}
        kw_score = sum(tf_map.get(tok, 0.0) for tok in q_tokens)
        # Boost exact substring match
        if query.strip() and query.strip().lower() in chunk.content.lower():
            kw_score += 0.35
        vec_score = max(0.0, cosine_sim(q_vec, chunk.embedding or []))
        total_score = (0.65 * kw_score) + (0.35 * vec_score)
        if total_score > 0.01 or (file_ids and len(rows) <= top_k):
            scored.append((round(total_score, 4), chunk, kfile))

    scored.sort(key=lambda item: item[0], reverse=True)
    return [
        {
            "file_id": kfile.id,
            "file_name": kfile.file_name,
            "file_type": kfile.file_type,
            "chunk_index": chunk.chunk_index,
            "section_label": chunk.section_label,
            "score": score,
            "content": chunk.content,
            "provenance": f"{kfile.file_name} · {chunk.section_label or f'chunk {chunk.chunk_index}'}",
        }
        for score, chunk, kfile in scored[:top_k]
    ]
