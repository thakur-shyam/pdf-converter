from typing import List, Optional, Union, Dict, Any, Literal
from pydantic import BaseModel, Field


class PageSettings(BaseModel):
    size: Literal["A4", "LETTER", "LEGAL"] = "A4"
    orientation: Literal["portrait", "landscape"] = "portrait"
    margin_top: float = Field(default=36.0, description="Top margin in points (72pt = 1in)")
    margin_bottom: float = Field(default=36.0, description="Bottom margin in points")
    margin_left: float = Field(default=40.0, description="Left margin in points")
    margin_right: float = Field(default=40.0, description="Right margin in points")


class ThemeSettings(BaseModel):
    primary_color: str = "#1e3a8a"      # Deep Royal Navy
    secondary_color: str = "#3b82f6"    # Vibrant Blue
    accent_color: str = "#0d9488"       # Teal Accent
    text_color: str = "#1f2937"         # Dark Slate
    heading_color: str = "#0f172a"      # Midnight Black
    background_color: str = "#ffffff"   # Clean White
    surface_color: str = "#f8fafc"      # Light Tint
    border_color: str = "#e2e8f0"       # Subtle Gray


class TypographySettings(BaseModel):
    font_family: Literal["Helvetica", "Times-Roman", "Courier"] = "Helvetica"
    heading_font: Literal["Helvetica-Bold", "Times-Bold", "Courier-Bold"] = "Helvetica-Bold"
    base_font_size: float = 10.0
    line_height: float = 1.45
    paragraph_spacing: float = 8.0
    heading_scale: float = 1.3


class HeaderFooterSettings(BaseModel):
    show_header: bool = True
    header_left: Optional[str] = ""
    header_right: Optional[str] = ""
    header_rule: bool = True
    show_footer: bool = True
    footer_left: Optional[str] = "Confidential & Proprietary"
    footer_center: Optional[str] = "Page {page} of {total}"
    footer_right: Optional[str] = ""
    footer_rule: bool = True


class DecorSettings(BaseModel):
    has_top_accent_bar: bool = True
    top_bar_height: float = 6.0
    top_bar_color: Optional[str] = None
    has_page_border: bool = False
    page_border_width: float = 1.0
    page_border_color: str = "#cbd5e1"
    rounded_corners: bool = False


# Section Blocks
class HeadingBlock(BaseModel):
    type: Literal["heading"] = "heading"
    text: str
    level: int = 1  # 1 to 4
    subtitle: Optional[str] = None
    badge: Optional[str] = None
    align: Literal["left", "center", "right"] = "left"


class ParagraphBlock(BaseModel):
    type: Literal["paragraph"] = "paragraph"
    text: str
    align: Literal["left", "center", "right", "justify"] = "left"
    is_lead: bool = False


class BulletListBlock(BaseModel):
    type: Literal["bullet_list"] = "bullet_list"
    items: List[str]
    style: Literal["bullet", "check", "numbered", "dash"] = "bullet"


class KeyValueItem(BaseModel):
    key: str
    value: str


class KeyValueGridBlock(BaseModel):
    type: Literal["key_value_grid"] = "key_value_grid"
    title: Optional[str] = None
    items: List[KeyValueItem]
    columns: int = 2


class TableBlock(BaseModel):
    type: Literal["table"] = "table"
    title: Optional[str] = None
    headers: List[str]
    rows: List[List[str]]
    alignments: Optional[List[Literal["left", "center", "right"]]] = None
    col_widths: Optional[List[float]] = None
    striped: bool = True


class CalloutBlock(BaseModel):
    type: Literal["callout"] = "callout"
    title: Optional[str] = None
    text: str
    callout_type: Literal["info", "warning", "success", "tip", "quote"] = "info"


class StatCard(BaseModel):
    label: str
    value: str
    subtext: Optional[str] = None
    color: Optional[str] = None


class StatCardsBlock(BaseModel):
    type: Literal["stat_cards"] = "stat_cards"
    cards: List[StatCard]


class SignatureBlock(BaseModel):
    type: Literal["signature_block"] = "signature_block"
    signer_name: str
    signer_title: str
    organization: Optional[str] = None
    date: Optional[str] = None


class DividerBlock(BaseModel):
    type: Literal["divider"] = "divider"
    style: Literal["solid", "dashed", "dotted", "accent"] = "solid"
    thickness: float = 1.0


# Union of all block types
DocumentBlock = Union[
    HeadingBlock,
    ParagraphBlock,
    BulletListBlock,
    KeyValueGridBlock,
    TableBlock,
    CalloutBlock,
    StatCardsBlock,
    SignatureBlock,
    DividerBlock,
]


class DocumentModel(BaseModel):
    id: Optional[str] = None
    title: str = "Document Title"
    subtitle: Optional[str] = None
    doc_type: str = "report"
    author: Optional[str] = None
    date: Optional[str] = None
    version: Optional[str] = None
    page: PageSettings = Field(default_factory=PageSettings)
    theme: ThemeSettings = Field(default_factory=ThemeSettings)
    typography: TypographySettings = Field(default_factory=TypographySettings)
    header_footer: HeaderFooterSettings = Field(default_factory=HeaderFooterSettings)
    decor: DecorSettings = Field(default_factory=DecorSettings)
    blocks: List[DocumentBlock] = Field(default_factory=list)


# Chat / AI generation requests
class GenerateDocRequest(BaseModel):
    prompt: str
    current_document: Optional[DocumentModel] = None
    style_preference: Optional[str] = None  # e.g., "minimal", "executive", "creative", "compact"


class ChatMessage(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    current_document: Optional[DocumentModel] = None
    instruction: str


class GenerateDocResponse(BaseModel):
    message: str
    document: DocumentModel
    applied_changes: List[str] = Field(default_factory=list)
