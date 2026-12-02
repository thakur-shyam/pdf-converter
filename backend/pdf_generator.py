"""
High-Fidelity PDF Generation Engine using ReportLab Platypus.
Intelligently handles layout, margins, typography, page numbering, headers, footers, borders, tables, and accents.
"""

import io
from typing import List, Tuple
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4, legal, landscape, portrait
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch, mm, cm
pt = 1.0
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    KeepTogether, HRFlowable
)
from reportlab.pdfgen import canvas
from document_schema import (
    DocumentModel, HeadingBlock, ParagraphBlock, BulletListBlock,
    KeyValueGridBlock, TableBlock, CalloutBlock, StatCardsBlock,
    SignatureBlock, DividerBlock
)


def hex_to_color(hex_str: str, default: colors.Color = colors.black) -> colors.Color:
    """Safely converts a hex color string like '#1e3a8a' to a ReportLab Color object."""
    if not hex_str:
        return default
    try:
        hex_clean = hex_str.strip().lstrip('#')
        if len(hex_clean) == 6:
            r = int(hex_clean[0:2], 16) / 255.0
            g = int(hex_clean[2:4], 16) / 255.0
            b = int(hex_clean[4:6], 16) / 255.0
            return colors.Color(r, g, b)
        elif len(hex_clean) == 3:
            r = int(hex_clean[0] * 2, 16) / 255.0
            g = int(hex_clean[1] * 2, 16) / 255.0
            b = int(hex_clean[2] * 2, 16) / 255.0
            return colors.Color(r, g, b)
    except Exception:
        pass
    return default


class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas to calculate total page count dynamically.
    Renders professional running headers, footers, page numbers ('Page X of Y'),
    top accent bars, and page borders.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_decorations(self, total_pages: int):
        doc_model: DocumentModel = getattr(self, "doc_model", None)
        if not doc_model:
            return

        width, height = self._pagesize
        hf = doc_model.header_footer
        decor = doc_model.decor
        theme = doc_model.theme
        typo = doc_model.typography
        page = doc_model.page

        margin_l = page.margin_left
        margin_r = page.margin_right
        margin_t = page.margin_top
        margin_b = page.margin_bottom

        primary_c = hex_to_color(theme.primary_color, colors.HexColor("#1e3a8a"))
        accent_c = hex_to_color(theme.accent_color, primary_c)
        text_muted = colors.HexColor("#64748b")
        border_c = hex_to_color(theme.border_color, colors.HexColor("#cbd5e1"))

        # 1. Top Decorative Accent Bar
        if decor.has_top_accent_bar:
            bar_c = hex_to_color(decor.top_bar_color, primary_c) if decor.top_bar_color else primary_c
            self.saveState()
            self.setFillColor(bar_c)
            self.rect(0, height - decor.top_bar_height, width, decor.top_bar_height, fill=1, stroke=0)
            self.restoreState()

        # 2. Page Border
        if decor.has_page_border:
            self.saveState()
            p_border_c = hex_to_color(decor.page_border_color, border_c)
            self.setStrokeColor(p_border_c)
            self.setLineWidth(decor.page_border_width)
            offset = 14
            self.rect(offset, offset, width - (2 * offset), height - (2 * offset), fill=0, stroke=1)
            self.restoreState()

        # 3. Running Header (if enabled)
        if hf.show_header:
            header_y = height - margin_t + 16
            self.saveState()
            self.setFont(typo.font_family, 8)
            self.setFillColor(text_muted)

            if hf.header_left:
                self.drawString(margin_l, header_y, str(hf.header_left).upper())
            if hf.header_right:
                self.drawRightString(width - margin_r, header_y, str(hf.header_right).upper())

            if hf.header_rule:
                self.setStrokeColor(border_c)
                self.setLineWidth(0.6)
                self.line(margin_l, header_y - 6, width - margin_r, header_y - 6)
            self.restoreState()

        # 4. Running Footer (if enabled)
        if hf.show_footer:
            footer_y = margin_b - 18
            self.saveState()
            self.setFont(typo.font_family, 8)
            self.setFillColor(text_muted)

            if hf.footer_rule:
                self.setStrokeColor(border_c)
                self.setLineWidth(0.6)
                self.line(margin_l, footer_y + 12, width - margin_r, footer_y + 12)

            if hf.footer_left:
                self.drawString(margin_l, footer_y, str(hf.footer_left))

            if hf.footer_center:
                page_str = hf.footer_center.format(page=self._pageNumber, total=total_pages)
                self.drawCentredString(width / 2.0, footer_y, page_str)

            if hf.footer_right:
                self.drawRightString(width - margin_r, footer_y, str(hf.footer_right))
            self.restoreState()


class PDFGenerator:
    """Compiles a DocumentModel into a high-quality binary PDF stream."""

    def __init__(self, doc: DocumentModel):
        self.doc = doc
        self.theme = doc.theme
        self.typo = doc.typography
        self.page = doc.page

        # Colors
        self.c_primary = hex_to_color(self.theme.primary_color, colors.HexColor("#1e3a8a"))
        self.c_secondary = hex_to_color(self.theme.secondary_color, colors.HexColor("#3b82f6"))
        self.c_accent = hex_to_color(self.theme.accent_color, colors.HexColor("#0d9488"))
        self.c_text = hex_to_color(self.theme.text_color, colors.HexColor("#1f2937"))
        self.c_heading = hex_to_color(self.theme.heading_color, colors.HexColor("#0f172a"))
        self.c_surface = hex_to_color(self.theme.surface_color, colors.HexColor("#f8fafc"))
        self.c_border = hex_to_color(self.theme.border_color, colors.HexColor("#e2e8f0"))

        # Determine Page Dimensions
        pagesize_map = {
            "A4": A4,
            "LETTER": letter,
            "LEGAL": legal,
        }
        base_size = pagesize_map.get(self.page.size.upper(), A4)
        if self.page.orientation.lower() == "landscape":
            self.page_size = landscape(base_size)
        else:
            self.page_size = portrait(base_size)

        self.printable_width = self.page_size[0] - self.page.margin_left - self.page.margin_right
        self._init_styles()

    def _init_styles(self):
        base_font = self.typo.font_family
        bold_font = self.typo.heading_font
        base_size = self.typo.base_font_size
        scale = self.typo.heading_scale

        self.styles = getSampleStyleSheet()

        # Normal body
        self.style_body = ParagraphStyle(
            'CustomBody',
            fontName=base_font,
            fontSize=base_size,
            leading=base_size * self.typo.line_height,
            textColor=self.c_text,
            spaceAfter=self.typo.paragraph_spacing,
        )

        self.style_lead = ParagraphStyle(
            'CustomLead',
            parent=self.style_body,
            fontSize=base_size * 1.15,
            leading=base_size * 1.15 * 1.45,
            textColor=self.c_text,
            spaceAfter=self.typo.paragraph_spacing * 1.25,
        )

        # Title
        self.style_title = ParagraphStyle(
            'CustomTitle',
            fontName=bold_font,
            fontSize=base_size * (scale ** 2.4),
            leading=base_size * (scale ** 2.4) * 1.15,
            textColor=self.c_primary,
            spaceAfter=4,
        )

        self.style_subtitle = ParagraphStyle(
            'CustomSubtitle',
            fontName=base_font,
            fontSize=base_size * 1.2,
            leading=base_size * 1.2 * 1.3,
            textColor=colors.HexColor("#64748b"),
            spaceAfter=self.typo.paragraph_spacing * 1.5,
        )

        # Headings H1 - H4
        self.style_h1 = ParagraphStyle(
            'CustomH1',
            fontName=bold_font,
            fontSize=base_size * (scale ** 1.8),
            leading=base_size * (scale ** 1.8) * 1.2,
            textColor=self.c_heading,
            spaceBefore=14,
            spaceAfter=6,
            keepWithNext=True,
        )

        self.style_h2 = ParagraphStyle(
            'CustomH2',
            fontName=bold_font,
            fontSize=base_size * (scale ** 1.3),
            leading=base_size * (scale ** 1.3) * 1.25,
            textColor=self.c_primary,
            spaceBefore=12,
            spaceAfter=5,
            keepWithNext=True,
        )

        self.style_h3 = ParagraphStyle(
            'CustomH3',
            fontName=bold_font,
            fontSize=base_size * scale,
            leading=base_size * scale * 1.25,
            textColor=self.c_heading,
            spaceBefore=8,
            spaceAfter=4,
            keepWithNext=True,
        )

        self.style_bullet = ParagraphStyle(
            'CustomBullet',
            parent=self.style_body,
            spaceAfter=4,
            leftIndent=14,
        )

    def _render_heading(self, b: HeadingBlock) -> List:
        story = []
        style_map = {1: self.style_h1, 2: self.style_h2, 3: self.style_h3}
        style = style_map.get(b.level, self.style_h3)

        # Alignments
        align_map = {"left": 0, "center": 1, "right": 2}
        effective_style = ParagraphStyle(f"{style.name}_{b.align}", parent=style, alignment=align_map.get(b.align, 0))

        content = b.text
        if b.badge:
            content = f"""<font size="{self.typo.base_font_size * 0.75}" color="{self.theme.secondary_color}"><b>[{b.badge.upper()}]</b></font> {content}"""

        story.append(Paragraph(content, effective_style))

        if b.subtitle:
            sub_style = ParagraphStyle(
                'HeadingSub',
                fontName=self.typo.font_family,
                fontSize=self.typo.base_font_size * 0.95,
                leading=self.typo.base_font_size * 1.25,
                textColor=colors.HexColor("#64748b"),
                spaceAfter=6,
                alignment=align_map.get(b.align, 0)
            )
            story.append(Paragraph(b.subtitle, sub_style))

        # Add decorative colored underline for Level 1 Headings
        if b.level == 1:
            story.append(HRFlowable(
                width="100%", thickness=1.5, color=self.c_secondary,
                spaceBefore=2, spaceAfter=8
            ))

        return story

    def _render_paragraph(self, b: ParagraphBlock) -> List:
        align_map = {"left": 0, "center": 1, "right": 2, "justify": 4}
        base_style = self.style_lead if b.is_lead else self.style_body
        style = ParagraphStyle(
            f"{base_style.name}_{b.align}",
            parent=base_style,
            alignment=align_map.get(b.align, 0)
        )
        # Format text with line breaks if any
        formatted_text = b.text.replace("\n", "<br/>")
        return [Paragraph(formatted_text, style)]

    def _render_bullet_list(self, b: BulletListBlock) -> List:
        story = []
        symbols = {
            "bullet": "&bull; ",
            "check": "&#x2713; ",
            "dash": "&mdash; ",
        }
        for i, item in enumerate(b.items):
            if b.style == "numbered":
                prefix = f"<b>{i+1}.</b> "
            else:
                sym = symbols.get(b.style, "&bull; ")
                prefix = f"""<font color="{self.theme.secondary_color}"><b>{sym}</b></font>"""
            
            p = Paragraph(f"{prefix}{item}", self.style_bullet)
            story.append(p)
        story.append(Spacer(1, 4))
        return story

    def _render_key_value_grid(self, b: KeyValueGridBlock) -> List:
        story = []
        if b.title:
            story.append(Paragraph(f"<b>{b.title}</b>", self.style_h3))

        items = b.items
        num_cols = max(1, min(b.columns, 3))
        col_width = self.printable_width / num_cols

        # Group items into rows
        rows_data = []
        for i in range(0, len(items), num_cols):
            chunk = items[i:i + num_cols]
            row_cells = []
            for item in chunk:
                cell_p = Paragraph(
                    f"""<font size="{self.typo.base_font_size * 0.85}" color="{self.theme.secondary_color}"><b>{item.key.upper()}</b></font><br/>"""
                    f"""<font size="{self.typo.base_font_size}" color="{self.theme.text_color}">{item.value}</font>""",
                    self.style_body
                )
                row_cells.append(cell_p)
            # Pad empty cells if last row is short
            while len(row_cells) < num_cols:
                row_cells.append("")
            rows_data.append(row_cells)

        if rows_data:
            t = Table(rows_data, colWidths=[col_width] * num_cols)
            t.setStyle(TableStyle([
                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                ('TOPPADDING', (0, 0), (-1, -1), 4),
                ('LEFTPADDING', (0, 0), (-1, -1), 0),
                ('RIGHTPADDING', (0, 0), (-1, -1), 10),
            ]))
            story.append(t)
            story.append(Spacer(1, 6))
        return story

    def _render_table(self, b: TableBlock) -> List:
        story = []
        if b.title:
            story.append(Paragraph(f"<b>{b.title}</b>", self.style_h3))

        num_cols = len(b.headers)
        if num_cols == 0:
            return story

        # Determine column widths
        if b.col_widths and len(b.col_widths) == num_cols:
            total_ratio = sum(b.col_widths)
            col_widths = [(w / total_ratio) * self.printable_width for w in b.col_widths]
        else:
            col_widths = [self.printable_width / num_cols] * num_cols

        # Header Cells
        header_cells = []
        for i, h in enumerate(b.headers):
            align = b.alignments[i] if b.alignments and i < len(b.alignments) else "left"
            align_map = {"left": 0, "center": 1, "right": 2}
            p_style = ParagraphStyle(
                f'TH_{i}',
                fontName=self.typo.heading_font,
                fontSize=self.typo.base_font_size * 0.9,
                textColor=colors.white,
                alignment=align_map.get(align, 0)
            )
            header_cells.append(Paragraph(h, p_style))

        # Row Cells
        table_data = [header_cells]
        for row in b.rows:
            row_cells = []
            for i, cell in enumerate(row):
                align = b.alignments[i] if b.alignments and i < len(b.alignments) else "left"
                align_map = {"left": 0, "center": 1, "right": 2}
                p_style = ParagraphStyle(
                    f'TD_{i}',
                    fontName=self.typo.font_family,
                    fontSize=self.typo.base_font_size * 0.9,
                    textColor=self.c_text,
                    alignment=align_map.get(align, 0)
                )
                row_cells.append(Paragraph(str(cell), p_style))
            table_data.append(row_cells)

        t = Table(table_data, colWidths=col_widths, repeatRows=1)
        
        # Base table styling
        t_style = [
            ('BACKGROUND', (0, 0), (-1, 0), self.c_primary),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('LEFTPADDING', (0, 0), (-1, -1), 8),
            ('RIGHTPADDING', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, self.c_border),
        ]

        if b.striped:
            for row_idx in range(1, len(table_data)):
                if row_idx % 2 == 0:
                    t_style.append(('BACKGROUND', (0, row_idx), (-1, row_idx), self.c_surface))

        t.setStyle(TableStyle(t_style))
        story.append(t)
        story.append(Spacer(1, 10))
        return story

    def _render_callout(self, b: CalloutBlock) -> List:
        # Theme colors for callout
        callout_colors = {
            "info": (colors.HexColor("#3b82f6"), colors.HexColor("#eff6ff")),
            "warning": (colors.HexColor("#f59e0b"), colors.HexColor("#fffbeb")),
            "success": (colors.HexColor("#10b981"), colors.HexColor("#ecfdf5")),
            "tip": (self.c_primary, self.c_surface),
            "quote": (colors.HexColor("#64748b"), colors.HexColor("#f8fafc")),
        }
        bar_color, bg_color = callout_colors.get(b.callout_type, (self.c_primary, self.c_surface))

        title_html = f"<b>{b.title}</b><br/>" if b.title else ""
        content_html = f"""<font size="{self.typo.base_font_size}" color="{self.theme.text_color}">{title_html}{b.text.replace(chr(10), '<br/>')}</font>"""
        
        p = Paragraph(content_html, self.style_body)
        
        # Box table with left accent bar
        box_table = Table([[p]], colWidths=[self.printable_width])
        box_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), bg_color),
            ('LINELEFT', (0, 0), (0, -1), 3.5, bar_color),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ('LEFTPADDING', (0, 0), (-1, -1), 12),
            ('RIGHTPADDING', (0, 0), (-1, -1), 12),
            ('BOX', (0, 0), (-1, -1), 0.5, self.c_border),
        ]))
        return [box_table, Spacer(1, 10)]

    def _render_stat_cards(self, b: StatCardsBlock) -> List:
        cards = b.cards
        if not cards:
            return []
        
        num_cards = min(len(cards), 4)
        col_width = self.printable_width / num_cards
        row_cells = []

        for card in cards:
            c_val_color = card.color if card.color else self.theme.primary_color
            html = f"""
            <font size="{self.typo.base_font_size * 0.8}" color="#64748b"><b>{card.label.upper()}</b></font><br/>
            <font size="{self.typo.base_font_size * 1.6}" color="{c_val_color}"><b>{card.value}</b></font>
            """
            if card.subtext:
                html += f"""<br/><font size="{self.typo.base_font_size * 0.75}" color="#059669">{card.subtext}</font>"""

            p = Paragraph(html, self.style_body)
            row_cells.append(p)

        t = Table([row_cells], colWidths=[col_width] * num_cards)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), self.c_surface),
            ('BOX', (0, 0), (-1, -1), 0.5, self.c_border),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, self.c_border),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ('LEFTPADDING', (0, 0), (-1, -1), 10),
            ('RIGHTPADDING', (0, 0), (-1, -1), 10),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))
        return [t, Spacer(1, 12)]

    def _render_signature_block(self, b: SignatureBlock) -> List:
        html = f"""
        <b>{b.signer_name}</b><br/>
        <font color="#64748b">{b.signer_title}</font><br/>
        """
        if b.organization:
            html += f"""<font color="#64748b">{b.organization}</font><br/>"""
        if b.date:
            html += f"""<font color="#94a3b8">Date: {b.date}</font>"""

        p_info = Paragraph(html, self.style_body)
        
        # Line for signature
        sig_width = 200
        sig_table = Table([
            [""],  # Space for signature
            [HRFlowable(width=sig_width, thickness=1, color=colors.HexColor("#475569"), spaceBefore=0, spaceAfter=4)],
            [p_info]
        ], colWidths=[sig_width])
        sig_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('LEFTPADDING', (0, 0), (-1, -1), 0),
            ('RIGHTPADDING', (0, 0), (-1, -1), 0),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 2),
            ('TOPPADDING', (0, 0), (-1, -1), 2),
        ]))
        return [Spacer(1, 10), KeepTogether([sig_table]), Spacer(1, 8)]

    def _render_divider(self, b: DividerBlock) -> List:
        div_c = self.c_secondary if b.style == "accent" else self.c_border
        return [
            HRFlowable(
                width="100%", thickness=b.thickness, color=div_c,
                spaceBefore=6, spaceAfter=8
            )
        ]

    def build_pdf(self) -> bytes:
        """Assembles all components into a polished PDF document buffer."""
        buffer = io.BytesIO()

        doc_template = SimpleDocTemplate(
            buffer,
            pagesize=self.page_size,
            leftMargin=self.page.margin_left,
            rightMargin=self.page.margin_right,
            topMargin=self.page.margin_top,
            bottomMargin=self.page.margin_bottom,
            title=self.doc.title,
            author=self.doc.author or "AI Document Engine",
        )

        story = []

        # Document Header / Hero Section
        if self.doc.title:
            story.append(Paragraph(self.doc.title, self.style_title))
        if self.doc.subtitle:
            story.append(Paragraph(self.doc.subtitle, self.style_subtitle))

        # Metadata Header strip (Author, Date, Version)
        meta_items = []
        if self.doc.author:
            meta_items.append(f"<b>Author:</b> {self.doc.author}")
        if self.doc.date:
            meta_items.append(f"<b>Date:</b> {self.doc.date}")
        if self.doc.version:
            meta_items.append(f"<b>Version:</b> {self.doc.version}")

        if meta_items:
            meta_str = " &nbsp;&nbsp;|&nbsp;&nbsp; ".join(meta_items)
            meta_style = ParagraphStyle(
                'MetaHeader',
                parent=self.style_body,
                fontSize=self.typo.base_font_size * 0.85,
                textColor=colors.HexColor("#64748b"),
                spaceAfter=10,
            )
            story.append(Paragraph(meta_str, meta_style))
            story.append(HRFlowable(width="100%", thickness=0.8, color=self.c_border, spaceBefore=2, spaceAfter=12))

        # Render each Block
        for block in self.doc.blocks:
            b_type = getattr(block, 'type', None)
            if b_type == 'heading':
                story.extend(self._render_heading(block))
            elif b_type == 'paragraph':
                story.extend(self._render_paragraph(block))
            elif b_type == 'bullet_list':
                story.extend(self._render_bullet_list(block))
            elif b_type == 'key_value_grid':
                story.extend(self._render_key_value_grid(block))
            elif b_type == 'table':
                story.extend(self._render_table(block))
            elif b_type == 'callout':
                story.extend(self._render_callout(block))
            elif b_type == 'stat_cards':
                story.extend(self._render_stat_cards(block))
            elif b_type == 'signature_block':
                story.extend(self._render_signature_block(block))
            elif b_type == 'divider':
                story.extend(self._render_divider(block))

        # Custom canvas maker that binds doc_model
        def canvas_maker(*args, **kwargs):
            canv = NumberedCanvas(*args, **kwargs)
            canv.doc_model = self.doc
            return canv

        doc_template.build(story, canvasmaker=canvas_maker)
        buffer.seek(0)
        return buffer.getvalue()
