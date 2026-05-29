#!/usr/bin/env python3
"""Convert competition markdown files to Word (.docx) format.
Stays entirely in E: drive — no C: drive access."""

import re
import os
from docx import Document
from docx.shared import Pt, Inches, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn

# ─── Configuration ───
COMPETITION_DIR = r"E:\AI工作空间\情感陪伴聊天AI\competition"
FILES = [
    "01-项目报名表.md",
    "03-项目开发说明.md",
    "04-商业落地计划书.md",
    "05-演示视频脚本.md",
]

# Brand colors
BRAND_PURPLE = RGBColor(0x7C, 0x6C, 0xFF)
BRAND_DARK = RGBColor(0x0B, 0x0F, 0x1A)

def set_cell_shading(cell, color_hex):
    """Set cell background color."""
    shading_elm = cell._element.get_or_add_tcPr()
    shading = shading_elm.makeelement(qn('w:shd'), {
        qn('w:fill'): color_hex,
        qn('w:val'): 'clear',
    })
    shading_elm.append(shading)

def add_styled_paragraph(doc, text, style=None, bold=False, font_size=None, color=None, alignment=None):
    """Add a styled paragraph."""
    p = doc.add_paragraph(style=style)
    run = p.add_run(text) if text else None
    if bold and run:
        run.bold = True
    if font_size and run:
        run.font.size = Pt(font_size)
    if color and run:
        run.font.color.rgb = color
    if alignment is not None:
        p.alignment = alignment
    # Set CJK font
    if run:
        run.font.name = '微软雅黑'
        r = run._element
        rPr = r.get_or_add_rPr()
        rFonts = rPr.makeelement(qn('w:rFonts'), {
            qn('w:eastAsia'): '微软雅黑'
        })
        rPr.insert(0, rFonts)
    return p

def parse_markdown_table(lines, start_idx):
    """Parse a markdown table starting at start_idx. Returns (rows, end_idx)."""
    header_line = lines[start_idx].strip()
    headers = [h.strip() for h in header_line.strip('|').split('|')]
    
    # Skip separator line
    i = start_idx + 2
    rows = []
    while i < len(lines) and lines[i].strip().startswith('|'):
        row = [c.strip() for c in lines[i].strip().strip('|').split('|')]
        rows.append(row)
        i += 1
    return headers, rows, i

def add_docx_table(doc, headers, rows):
    """Add a formatted table to the document."""
    table = doc.add_table(rows=len(rows) + 1, cols=len(headers))
    table.style = 'Table Grid'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    
    # Header row
    for j, header in enumerate(headers):
        cell = table.rows[0].cells[j]
        cell.text = header
        for paragraph in cell.paragraphs:
            paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in paragraph.runs:
                run.bold = True
                run.font.size = Pt(10)
                run.font.name = '微软雅黑'
                r = run._element
                rPr = r.get_or_add_rPr()
                rFonts = rPr.makeelement(qn('w:rFonts'), {qn('w:eastAsia'): '微软雅黑'})
                rPr.insert(0, rFonts)
        set_cell_shading(cell, "E8E3FF")
    
    # Data rows
    for i, row in enumerate(rows):
        for j, val in enumerate(row):
            if j < len(headers):
                cell = table.rows[i + 1].cells[j]
                cell.text = val
                for paragraph in cell.paragraphs:
                    for run in paragraph.runs:
                        run.font.size = Pt(9)
                        run.font.name = '微软雅黑'
                        r = run._element
                        rPr = r.get_or_add_rPr()
                        rFonts = rPr.makeelement(qn('w:rFonts'), {qn('w:eastAsia'): '微软雅黑'})
                        rPr.insert(0, rFonts)
    
    doc.add_paragraph()  # spacer
    return table

def convert_md_to_docx(input_path, output_path):
    """Convert a single markdown file to .docx."""
    with open(input_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    lines = content.split('\n')
    doc = Document()
    
    # Set default font
    style = doc.styles['Normal']
    font = style.font
    font.name = '微软雅黑'
    font.size = Pt(10.5)
    style.element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
    
    # Set margins
    for section in doc.sections:
        section.top_margin = Cm(2.0)
        section.bottom_margin = Cm(2.0)
        section.left_margin = Cm(2.5)
        section.right_margin = Cm(2.5)
    
    i = 0
    in_code_block = False
    code_lines = []
    in_mermaid = False
    mermaid_lines = []
    
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()
        
        # Skip empty lines at start
        if i == 0 and not stripped:
            i += 1
            continue
        
        # Code blocks (fenced)
        if stripped.startswith('```'):
            if in_code_block:
                # End code block
                code_text = '\n'.join(code_lines)
                p = doc.add_paragraph()
                run = p.add_run(code_text)
                run.font.name = 'Consolas'
                run.font.size = Pt(8.5)
                run.font.color.rgb = RGBColor(0x33, 0x33, 0x33)
                p.paragraph_format.left_indent = Cm(1)
                doc.add_paragraph()
                code_lines = []
                in_code_block = False
                in_mermaid = False
                mermaid_lines = []
            elif stripped == '```mermaid':
                in_mermaid = True
                in_code_block = True
                i += 1
                continue
            else:
                in_code_block = True
                in_mermaid = False
                code_lines = []
            i += 1
            continue
        
        if in_code_block:
            code_lines.append(line)
            i += 1
            continue
        
        # Mermaid diagram block
        if in_mermaid and stripped and not stripped.startswith('```'):
            mermaid_lines.append(line)
            i += 1
            continue
        
        # Headings
        if stripped.startswith('#'):
            level = len(stripped) - len(stripped.lstrip('#'))
            heading_text = stripped.lstrip('#').strip()
            if level <= 3:
                doc.add_heading(heading_text, level=level)
                # Style the heading with brand color
                last_p = doc.paragraphs[-1]
                for run in last_p.runs:
                    if level == 1:
                        run.font.color.rgb = BRAND_PURPLE
                        run.font.size = Pt(18)
                    elif level == 2:
                        run.font.size = Pt(14)
                    elif level == 3:
                        run.font.size = Pt(12)
                    run.font.name = '微软雅黑'
                    r = run._element
                    rPr = r.get_or_add_rPr()
                    rFonts = rPr.makeelement(qn('w:rFonts'), {qn('w:eastAsia'): '微软雅黑'})
                    rPr.insert(0, rFonts)
            else:
                p = doc.add_paragraph()
                run = p.add_run(heading_text)
                run.bold = True
                run.font.size = Pt(11)
                run.font.name = '微软雅黑'
                r = run._element
                rPr = r.get_or_add_rPr()
                rFonts = rPr.makeelement(qn('w:rFonts'), {qn('w:eastAsia'): '微软雅黑'})
                rPr.insert(0, rFonts)
            i += 1
            continue
        
        # Tables
        if stripped.startswith('|') and i + 2 < len(lines) and lines[i + 1].strip().startswith('|') and '---' in lines[i + 1]:
            headers, rows, next_idx = parse_markdown_table(lines, i)
            add_docx_table(doc, headers, rows)
            i = next_idx
            continue
        
        # Blockquotes
        if stripped.startswith('>'):
            quote_text = stripped[1:].strip()
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(1)
            run = p.add_run(quote_text)
            run.italic = True
            run.font.size = Pt(10)
            run.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
            run.font.name = '微软雅黑'
            r = run._element
            rPr = r.get_or_add_rPr()
            rFonts = rPr.makeelement(qn('w:rFonts'), {qn('w:eastAsia'): '微软雅黑'})
            rPr.insert(0, rFonts)
            i += 1
            continue
        
        # Horizontal rules
        if stripped == '---':
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(6)
            run = p.add_run('─' * 60)
            run.font.color.rgb = RGBColor(0xCC, 0xCC, 0xCC)
            run.font.size = Pt(8)
            i += 1
            continue
        
        # Regular paragraph — parse inline formatting
        if stripped:
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(4)
            parse_inline_markdown(p, stripped)
        
        i += 1
    
    # Save
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    doc.save(output_path)
    print(f"  ✅ {os.path.basename(output_path)}")

def parse_inline_markdown(paragraph, text):
    """Parse bold, italic, inline code in a line."""
    # Handle bold **text**
    pattern = r'(\*\*.*?\*\*|`.*?`|\*[^*]+\*|\[.*?\]\(.*?\))'
    parts = re.split(pattern, text)
    
    for part in parts:
        if not part:
            continue
        if part.startswith('**') and part.endswith('**'):
            run = paragraph.add_run(part[2:-2])
            run.bold = True
        elif part.startswith('*') and part.endswith('*') and len(part) > 2:
            run = paragraph.add_run(part[1:-1])
            run.italic = True
        elif part.startswith('`') and part.endswith('`'):
            run = paragraph.add_run(part[1:-1])
            run.font.name = 'Consolas'
            run.font.size = Pt(9)
            run.font.color.rgb = RGBColor(0x7C, 0x6C, 0xFF)
        elif part.startswith('[') and '](' in part:
            # Link: [text](url)
            match = re.match(r'\[(.*?)\]\((.*?)\)', part)
            if match:
                link_text, url = match.groups()
                run = paragraph.add_run(link_text)
                run.font.color.rgb = BRAND_PURPLE
                run.underline = True
        else:
            run = paragraph.add_run(part)
        
        # Set CJK font for all runs
        if run:
            run.font.name = '微软雅黑'
            run.font.size = Pt(10.5)
            r = run._element
            rPr = r.get_or_add_rPr()
            rFonts = rPr.makeelement(qn('w:rFonts'), {qn('w:eastAsia'): '微软雅黑'})
            rPr.insert(0, rFonts)

# ─── Main ───
if __name__ == '__main__':
    print("开始转换 Markdown → Word...\n")
    
    for filename in FILES:
        input_path = os.path.join(COMPETITION_DIR, filename)
        output_filename = filename.replace('.md', '.docx')
        output_path = os.path.join(COMPETITION_DIR, output_filename)
        
        if not os.path.exists(input_path):
            print(f"  ⚠️ 文件不存在，跳过: {filename}")
            continue
        
        convert_md_to_docx(input_path, output_path)
    
    print(f"\n🎉 全部转换完成！文件位置：{COMPETITION_DIR}")
