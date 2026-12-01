import os
import uuid
from typing import Dict, Any, List
from docx import Document as DocxDocument
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from pptx import Presentation
from pptx.util import Inches as PptxInches, Pt as PptxPt
from pptx.dml.color import RGBColor as PptxRGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib import colors

from app.config import settings

def generate_docx_file(title: str, sections: List[Dict[str, Any]], disclaimer: str) -> str:
    filename = f"Lumine_Document_{uuid.uuid4().hex[:8]}.docx"
    filepath = os.path.join(settings.EXPORT_DIR, filename)

    doc = DocxDocument()

    # Document Header Title
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(20)
    title_p.paragraph_format.space_after = Pt(8)
    title_run = title_p.add_run(title)
    title_run.font.name = "Calibri"
    title_run.font.size = Pt(24)
    title_run.font.bold = True
    title_run.font.color.rgb = RGBColor(0x11, 0x18, 0x27)

    # Subtitle / Metadata
    sub_p = doc.add_paragraph()
    sub_p.paragraph_format.space_after = Pt(20)
    sub_run = sub_p.add_run("Executive Deliverable | Synthesized via Lumine Business Intelligence")
    sub_run.font.name = "Calibri"
    sub_run.font.size = Pt(10)
    sub_run.font.color.rgb = RGBColor(0x4B, 0x55, 0x63)

    # Disclaimer Callout Box
    if disclaimer:
        disc_table = doc.add_table(rows=1, cols=1)
        disc_table.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = disc_table.cell(0, 0)
        cell.width = Inches(6.5)
        cell_p = cell.paragraphs[0]
        cell_p.paragraph_format.space_before = Pt(6)
        cell_p.paragraph_format.space_after = Pt(6)
        disc_run = cell_p.add_run(disclaimer)
        disc_run.font.name = "Calibri"
        disc_run.font.size = Pt(8.5)
        disc_run.font.italic = True
        disc_run.font.color.rgb = RGBColor(0x6B, 0x72, 0x80)

    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    # Add Sections
    for sec in sections:
        heading = sec.get("heading", "Section")
        content = sec.get("content", "")
        key_points = sec.get("key_points", [])

        h_p = doc.add_paragraph()
        h_p.paragraph_format.space_before = Pt(14)
        h_p.paragraph_format.space_after = Pt(4)
        h_run = h_p.add_run(heading)
        h_run.font.name = "Calibri"
        h_run.font.size = Pt(14)
        h_run.font.bold = True
        h_run.font.color.rgb = RGBColor(0x1E, 0x40, 0xAF) # Cobalt Accent

        c_p = doc.add_paragraph()
        c_p.paragraph_format.space_after = Pt(6)
        c_run = c_p.add_run(content)
        c_run.font.name = "Calibri"
        c_run.font.size = Pt(11)
        c_run.font.color.rgb = RGBColor(0x1F, 0x29, 0x37)

        if key_points:
            for kp in key_points:
                bp = doc.add_paragraph(style='List Bullet')
                bp.paragraph_format.space_after = Pt(2)
                bp_run = bp.add_run(kp)
                bp_run.font.name = "Calibri"
                bp_run.font.size = Pt(10.5)

    doc.save(filepath)
    return filename

def generate_pptx_file(topic: str, slides_data: List[Dict[str, Any]], deck_type: str) -> str:
    filename = f"Lumine_Presentation_{uuid.uuid4().hex[:8]}.pptx"
    filepath = os.path.join(settings.EXPORT_DIR, filename)

    prs = Presentation()
    prs.slide_width = PptxInches(13.333)  # 16:9 Widescreen
    prs.slide_height = PptxInches(7.5)

    blank_layout = prs.slide_layouts[6]

    # Color palette
    bg_color = PptxRGBColor(0x0B, 0x0D, 0x11)  # Deep obsidian
    card_color = PptxRGBColor(0x13, 0x16, 0x1C)
    accent_cobalt = PptxRGBColor(0x25, 0x63, 0xEB)
    text_white = PptxRGBColor(0xF3, 0xF4, 0xF6)
    text_muted = PptxRGBColor(0x9C, 0xA3, 0xAF)

    for i, slide_info in enumerate(slides_data):
        slide = prs.slides.add_slide(blank_layout)

        # Slide background fill shape
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
        bg.fill.solid()
        bg.fill.fore_color.rgb = bg_color
        bg.line.fill.background()

        # Top Accent Header Bar
        top_bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, PptxInches(0.1))
        top_bar.fill.solid()
        top_bar.fill.fore_color.rgb = accent_cobalt
        top_bar.line.fill.background()

        # Slide Number Badge & Brand watermark
        meta_box = slide.shapes.add_textbox(PptxInches(1.0), PptxInches(0.4), PptxInches(11.3), PptxInches(0.4))
        meta_tf = meta_box.text_frame
        meta_p = meta_tf.paragraphs[0]
        meta_p.text = f"LUMINE INTELLIGENCE | SLIDE {slide_info.get('slide_number', i+1):02d} OF {len(slides_data):02d}"
        meta_p.font.size = PptxPt(10)
        meta_p.font.bold = True
        meta_p.font.color.rgb = accent_cobalt

        # Main Title
        title_box = slide.shapes.add_textbox(PptxInches(1.0), PptxInches(0.9), PptxInches(11.3), PptxInches(1.0))
        title_tf = title_box.text_frame
        title_tf.word_wrap = True
        title_p = title_tf.paragraphs[0]
        title_p.text = slide_info.get("title", "Untitled Slide")
        title_p.font.size = PptxPt(28)
        title_p.font.bold = True
        title_p.font.color.rgb = text_white

        # Subtitle
        sub = slide_info.get("subtitle")
        if sub:
            sub_p = title_tf.add_paragraph()
            sub_p.text = sub
            sub_p.font.size = PptxPt(14)
            sub_p.font.color.rgb = text_muted
            sub_p.space_before = PptxPt(4)

        # Content Card shape
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, PptxInches(1.0), PptxInches(2.3), PptxInches(11.333), PptxInches(4.4))
        card.fill.solid()
        card.fill.fore_color.rgb = card_color
        card.line.color.rgb = PptxRGBColor(0x23, 0x27, 0x32)

        # Content Text Box inside card
        content_box = slide.shapes.add_textbox(PptxInches(1.3), PptxInches(2.6), PptxInches(10.7), PptxInches(3.8))
        tf = content_box.text_frame
        tf.word_wrap = True

        bullets = slide_info.get("bullet_points", [])
        for j, b in enumerate(bullets):
            p = tf.paragraphs[0] if j == 0 else tf.add_paragraph()
            p.text = f"•  {b}"
            p.font.size = PptxPt(16)
            p.font.color.rgb = text_white
            p.space_after = PptxPt(14)

        # Speaker notes
        notes = slide_info.get("speaker_notes")
        if notes:
            notes_slide = slide.notes_slide
            notes_text_frame = notes_slide.notes_text_frame
            notes_text_frame.text = notes

    prs.save(filepath)
    return filename

def generate_xlsx_file(title: str, sheets_data: List[Dict[str, Any]]) -> str:
    filename = f"Lumine_Model_{uuid.uuid4().hex[:8]}.xlsx"
    filepath = os.path.join(settings.EXPORT_DIR, filename)

    wb = openpyxl.Workbook()
    # Remove default sheet
    wb.remove(wb.active)

    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color="1E40AF", end_color="1E40AF", fill_type="solid")
    regular_font = Font(name="Calibri", size=10, color="111827")
    bold_font = Font(name="Calibri", size=10, bold=True, color="111827")
    thin_border = Border(
        left=Side(style="thin", color="E5E7EB"),
        right=Side(style="thin", color="E5E7EB"),
        top=Side(style="thin", color="E5E7EB"),
        bottom=Side(style="thin", color="E5E7EB")
    )

    for sheet_info in sheets_data:
        s_name = (sheet_info.get("sheet_name") or sheet_info.get("name") or "Sheet")[:31]
        ws = wb.create_sheet(title=s_name)

        # Title Block
        ws.cell(row=1, column=1, value=title).font = Font(name="Calibri", size=14, bold=True, color="111827")
        ws.cell(row=2, column=1, value=f"Scenario: {s_name} | Generated via Lumine Intelligence").font = Font(name="Calibri", size=9, italic=True, color="6B7280")

        headers = sheet_info.get("headers") or sheet_info.get("columns") or []
        rows = sheet_info.get("rows", [])

        # Write Headers at Row 4
        for col_idx, h in enumerate(headers, start=1):
            cell = ws.cell(row=4, column=col_idx, value=h)
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = Alignment(horizontal="center" if col_idx > 1 else "left", vertical="center")
            ws.column_dimensions[openpyxl.utils.get_column_letter(col_idx)].width = max(len(str(h)) + 6, 18)

        # Write Data Rows
        start_row = 5
        for row_idx, r in enumerate(rows, start=start_row):
            for col_idx, val in enumerate(r, start=1):
                cell = ws.cell(row=row_idx, column=col_idx, value=val)
                cell.font = bold_font if "profit" in str(r[0]).lower() or "ebitda" in str(r[0]).lower() else regular_font
                cell.border = thin_border
                if isinstance(val, (int, float)):
                    cell.number_format = "$#,##0" if val > 1000 else "0"
                    cell.alignment = Alignment(horizontal="right")
                else:
                    cell.alignment = Alignment(horizontal="left" if col_idx == 1 else "center")

    wb.save(filepath)
    return filename

def generate_pdf_file(title: str, sections: List[Dict[str, Any]], disclaimer: str) -> str:
    filename = f"Lumine_Executive_Report_{uuid.uuid4().hex[:8]}.pdf"
    filepath = os.path.join(settings.EXPORT_DIR, filename)

    doc = SimpleDocTemplate(
        filepath,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=22,
        leading=26,
        textColor=colors.HexColor('#111827'),
        fontName='Helvetica-Bold'
    )
    meta_style = ParagraphStyle(
        'DocMeta',
        parent=styles['Normal'],
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#6B7280'),
        fontName='Helvetica-Oblique'
    )
    heading_style = ParagraphStyle(
        'SecHeading',
        parent=styles['Heading2'],
        fontSize=13,
        leading=17,
        textColor=colors.HexColor('#1E40AF'),
        fontName='Helvetica-Bold',
        spaceBefore=12,
        spaceAfter=4
    )
    body_style = ParagraphStyle(
        'SecBody',
        parent=styles['Normal'],
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#1F2937'),
        fontName='Helvetica',
        spaceAfter=6
    )
    bullet_style = ParagraphStyle(
        'SecBullet',
        parent=styles['Normal'],
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor('#374151'),
        fontName='Helvetica',
        leftIndent=15,
        spaceAfter=3
    )

    story = []
    story.append(Paragraph(title, title_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph("Executive Briefing | Generated via Lumine Platform", meta_style))
    story.append(Spacer(1, 8))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#2563EB'), spaceAfter=14))

    if disclaimer:
        disc_p = Paragraph(f"<i>{disclaimer}</i>", meta_style)
        disc_table = Table([[disc_p]], colWidths=[530])
        disc_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F3F4F6')),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#D1D5DB')),
            ('TOPPADDING', (0,0), (-1,-1), 6),
            ('BOTTOMPADDING', (0,0), (-1,-1), 6),
            ('LEFTPADDING', (0,0), (-1,-1), 10),
            ('RIGHTPADDING', (0,0), (-1,-1), 10),
        ]))
        story.append(disc_table)
        story.append(Spacer(1, 14))

    for sec in sections:
        heading = sec.get("heading", "")
        content = sec.get("content", "")
        kps = sec.get("key_points", [])

        story.append(Paragraph(heading, heading_style))
        story.append(Paragraph(content, body_style))

        for kp in kps:
            story.append(Paragraph(f"• {kp}", bullet_style))
        story.append(Spacer(1, 6))

    doc.build(story)
    return filename


def validate_exported_file(filename: str, fmt: str) -> Dict[str, Any]:
    """Opens and validates generated Office/PDF deliverable integrity post-creation."""
    from pypdf import PdfReader

    filepath = os.path.join(settings.EXPORT_DIR, os.path.basename(filename))
    if not os.path.exists(filepath):
        raise ValueError(f"Generated file missing at {filepath}")
    size = os.path.getsize(filepath)
    if size <= 100:
        raise ValueError(f"Generated {fmt} file is suspiciously small ({size} bytes)")

    ext = fmt.lower()
    if ext == "docx":
        d = DocxDocument(filepath)
        return {"valid": True, "size": size, "paragraphs": len(d.paragraphs)}
    if ext == "pptx":
        p = Presentation(filepath)
        return {"valid": True, "size": size, "slides": len(p.slides)}
    if ext == "xlsx":
        wb = openpyxl.load_workbook(filepath, read_only=True)
        return {"valid": True, "size": size, "sheets": len(wb.sheetnames)}
    if ext == "pdf":
        reader = PdfReader(filepath)
        return {"valid": True, "size": size, "pages": len(reader.pages)}
    return {"valid": True, "size": size}

