"""
DocuCraft AI — Streamlit Platform for AI-Powered PDF & Document Automation.
Redesigned with Premium SaaS Minimal UI, Clean Hierarchy & Enterprise API Security.
"""

import os
import sys
import base64
import streamlit as st
from dotenv import load_dotenv

# Ensure backend directory is in python module search path
BACKEND_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend")
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

# Import backend models and PDF engine
from document_schema import (
    DocumentModel, PageSettings, ThemeSettings, TypographySettings,
    HeaderFooterSettings, DecorSettings, HeadingBlock, ParagraphBlock,
    BulletListBlock, KeyValueGridBlock, KeyValueItem, TableBlock,
    CalloutBlock, StatCardsBlock, StatCard, SignatureBlock, DividerBlock
)
from pdf_generator import PDFGenerator
from gemini_service import (
    GeminiDocumentService,
    GeminiConfigError,
    GeminiQuotaError,
    GeminiServiceError,
)
import templates

# Load local environment variables if available
load_dotenv(os.path.join(BACKEND_DIR, ".env"))

# ----------------- PAGE CONFIGURATION -----------------
st.set_page_config(
    page_title="DocuCraft AI — Document Automation Platform",
    page_icon="📄",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# ----------------- SECURE API KEY MANAGEMENT -----------------
def get_secure_api_key() -> str:
    """
    Securely resolves the Gemini API key in strict priority order:
    1. Runtime user-provided session override
    2. Streamlit Secrets (st.secrets)
    3. Environment Variable (GEMINI_API_KEY)
    Never exposes or logs the raw key to the frontend.
    """
    if st.session_state.get("_custom_api_key"):
        return st.session_state["_custom_api_key"]

    try:
        if hasattr(st, "secrets") and "GEMINI_API_KEY" in st.secrets:
            key = st.secrets["GEMINI_API_KEY"]
            if key and key.strip() and "your_gemini" not in key.lower():
                return key.strip()
    except Exception:
        pass

    env_key = os.getenv("GEMINI_API_KEY", "")
    if env_key and env_key.strip() and "your_gemini" not in env_key.lower():
        return env_key.strip()

    return ""


# ----------------- MODERN MIDNIGHT SAAS DESIGN SYSTEM (CSS) -----------------
st.markdown("""
<style>
    /* Global Typography & Palette */
    html, body, [class*="css"] {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        color: #F8FAFC;
    }

    /* Main Container Background & Clean Top Margin */
    .stApp {
        background-color: #0B1120;
    }
    .block-container {
        padding-top: 1.5rem !important;
        padding-bottom: 2rem !important;
        max-width: 1440px;
    }

    /* Hide Default Streamlit Header & Sidebar so Top Nav isn't clipped */
    [data-testid="stHeader"],
    [data-testid="stToolbar"],
    [data-testid="stSidebar"],
    [data-testid="collapsedControl"] {
        display: none !important;
    }

    /* Top Brand Header */
    .brand-title {
        font-size: 1.4rem;
        font-weight: 800;
        color: #F8FAFC;
        letter-spacing: -0.025em;
        display: flex;
        align-items: center;
        gap: 0.55rem;
        margin-bottom: 0.2rem;
    }
    .brand-badge {
        font-size: 0.68rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        background: rgba(99, 102, 241, 0.18);
        color: #818CF8;
        padding: 0.22rem 0.65rem;
        border-radius: 9999px;
        border: 1px solid rgba(99, 102, 241, 0.35);
    }
    .brand-subtitle {
        font-size: 0.84rem;
        color: #94A3B8;
        margin-bottom: 0.9rem;
    }

    /* Security Status Badges */
    .badge-secure {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.75rem;
        font-weight: 600;
        color: #34D399;
        background-color: rgba(16, 185, 129, 0.12);
        padding: 0.35rem 0.8rem;
        border-radius: 10px;
        border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .badge-unconfigured {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.75rem;
        font-weight: 600;
        color: #F87171;
        background-color: rgba(239, 68, 68, 0.12);
        padding: 0.35rem 0.8rem;
        border-radius: 10px;
        border: 1px solid rgba(239, 68, 68, 0.3);
    }

    /* Buttons & Popover Triggers */
    .stButton > button,
    [data-testid="stPopover"] > button {
        border-radius: 10px !important;
        font-weight: 600 !important;
        font-size: 0.82rem !important;
        transition: all 0.15s ease-in-out !important;
        border: 1px solid #334155 !important;
        background-color: #1E293B !important;
        color: #F1F5F9 !important;
        padding: 0.5rem 0.95rem !important;
    }
    .stButton > button:hover,
    [data-testid="stPopover"] > button:hover {
        border-color: #6366F1 !important;
        color: #FFFFFF !important;
        background-color: #273549 !important;
        box-shadow: 0 2px 10px rgba(99, 102, 241, 0.2) !important;
    }

    /* Primary Action CTA Button */
    .stDownloadButton > button {
        background: #4F46E5 !important;
        color: #FFFFFF !important;
        border: none !important;
        font-weight: 600 !important;
        font-size: 0.85rem !important;
        border-radius: 10px !important;
        padding: 0.55rem 1.25rem !important;
        box-shadow: 0 4px 14px rgba(79, 70, 229, 0.35) !important;
        transition: all 0.15s ease-in-out !important;
    }
    .stDownloadButton > button:hover {
        background: #6366F1 !important;
        box-shadow: 0 6px 18px rgba(99, 102, 241, 0.45) !important;
    }

    /* Tab Headers (Fixed padding so text never clips) */
    .stTabs [data-baseweb="tab-list"] {
        gap: 0.4rem;
        background-color: #111827;
        border: 1px solid #1E293B;
        border-radius: 12px;
        padding: 0.35rem;
    }
    .stTabs [data-baseweb="tab"] {
        border-radius: 9px !important;
        padding: 0.5rem 1.15rem !important;
        font-weight: 600 !important;
        font-size: 0.84rem !important;
        color: #94A3B8 !important;
        border: none !important;
        background-color: transparent !important;
    }
    .stTabs [aria-selected="true"] {
        background-color: #4F46E5 !important;
        color: #FFFFFF !important;
    }

    /* Input Fields */
    .stTextInput input, .stTextArea textarea, .stSelectbox select {
        background-color: #0F172A !important;
        border-radius: 10px !important;
        border: 1px solid #334155 !important;
        color: #F8FAFC !important;
        font-size: 0.85rem !important;
    }
    .stTextInput input:focus, .stTextArea textarea:focus {
        border-color: #6366F1 !important;
        box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.25) !important;
    }

    /* Expanders & Chat Container */
    .streamlit-expanderHeader {
        font-weight: 600 !important;
        color: #F1F5F9 !important;
        font-size: 0.85rem !important;
        border-radius: 10px !important;
        background-color: #111827 !important;
    }

    /* PDF Iframe Viewer Wrapper */
    iframe {
        border: 1px solid #334155 !important;
        border-radius: 14px !important;
        background-color: #FFFFFF !important;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45) !important;
    }
</style>
""", unsafe_allow_html=True)

# ----------------- SESSION STATE -----------------
if "current_doc" not in st.session_state:
    st.session_state.current_doc = templates.get_executive_report_template()

if "chat_history" not in st.session_state:
    st.session_state.chat_history = [
        {
            "role": "assistant",
            "content": "Hello! I am your AI Document Copilot. Provide any text, rough notes, or design instructions to generate or refine publication-ready PDFs.",
            "changes": []
        }
    ]

# ----------------- TOP HEADER -----------------
active_key = get_secure_api_key()
is_key_configured = bool(active_key)

header_col1, header_col2 = st.columns([3, 1])
with header_col1:
    st.markdown("""
        <div class="brand-title">
            📄 DocuCraft AI <span class="brand-badge">SaaS Engine</span>
        </div>
        <div class="brand-subtitle">
            Enterprise Document & PDF Automation with Intelligent Typography & Layout Optimization
        </div>
    """, unsafe_allow_html=True)

with header_col2:
    if is_key_configured:
        st.markdown("""
            <div style="text-align: right; padding-top: 6px;">
                <span class="badge-secure">● Gemini API Active</span>
            </div>
        """, unsafe_allow_html=True)
    else:
        st.markdown("""
            <div style="text-align: right; padding-top: 6px;">
                <span class="badge-unconfigured">○ Offline Demo Mode</span>
            </div>
        """, unsafe_allow_html=True)


# ----------------- TOP HORIZONTAL TOOLBAR (FORMERLY SIDEBAR) -----------------
with st.container():
    tb_col1, tb_col2, tb_col3, tb_col4, tb_col5 = st.columns(5, gap="small")

    # 1. Document Templates
    with tb_col1:
        with st.popover("📑 Templates", use_container_width=True):
            st.markdown("**Document Presets**")
            preset_options = [
                "Select a template...",
                "Executive Strategy Report (Corporate)",
                "Staff Systems Architect Resume (Career)",
                "Commercial Services Invoice (Finance)",
                "Mutual Non-Disclosure Agreement (Legal)"
            ]
            chosen_preset = st.selectbox("Pre-Engineered Presets:", preset_options, label_visibility="collapsed")

            if chosen_preset == "Executive Strategy Report (Corporate)":
                if st.button("Apply Executive Report", use_container_width=True):
                    st.session_state.current_doc = templates.get_executive_report_template()
                    st.toast("Applied Executive Report template", icon="📄")
                    st.rerun()
            elif chosen_preset == "Staff Systems Architect Resume (Career)":
                if st.button("Apply Tech Resume", use_container_width=True):
                    st.session_state.current_doc = templates.get_modern_resume_template()
                    st.toast("Applied Tech Resume template", icon="📄")
                    st.rerun()
            elif chosen_preset == "Commercial Services Invoice (Finance)":
                if st.button("Apply Commercial Invoice", use_container_width=True):
                    st.session_state.current_doc = templates.get_invoice_template()
                    st.toast("Applied Commercial Invoice template", icon="📄")
                    st.rerun()
            elif chosen_preset == "Mutual Non-Disclosure Agreement (Legal)":
                if st.button("Apply Mutual NDA", use_container_width=True):
                    st.session_state.current_doc = templates.get_nda_contract_template()
                    st.toast("Applied Legal Agreement template", icon="📄")
                    st.rerun()

    # 2. Colors & Themes
    with tb_col2:
        with st.popover("🎨 Colors", use_container_width=True):
            st.markdown("**Color Palette & Themes**")
            theme_presets = {
                "Corporate Navy": ("#0f2b48", "#2563eb", "#0d9488", "#f1f5f9"),
                "Emerald Finance": ("#047857", "#10b981", "#f59e0b", "#f0fdf4"),
                "Indigo Tech": ("#1e1e2f", "#6366f1", "#4f46e5", "#f8fafc"),
                "Crimson Legal": ("#334155", "#475569", "#dc2626", "#fef2f2"),
                "Minimal Charcoal": ("#18181b", "#52525b", "#71717a", "#fafafa"),
                "Warm Terracotta": ("#7c2d12", "#ea580c", "#d97706", "#fff7ed"),
            }
            selected_theme = st.selectbox("Palette Harmony:", ["Custom Palette"] + list(theme_presets.keys()))
            if selected_theme in theme_presets:
                p, s, a, bg = theme_presets[selected_theme]
                st.session_state.current_doc.theme.primary_color = p
                st.session_state.current_doc.theme.secondary_color = s
                st.session_state.current_doc.theme.accent_color = a
                st.session_state.current_doc.theme.surface_color = bg

            col_clr1, col_clr2 = st.columns(2)
            with col_clr1:
                st.session_state.current_doc.theme.primary_color = st.color_picker(
                    "Primary", st.session_state.current_doc.theme.primary_color
                )
                st.session_state.current_doc.theme.accent_color = st.color_picker(
                    "Accent", st.session_state.current_doc.theme.accent_color
                )
            with col_clr2:
                st.session_state.current_doc.theme.secondary_color = st.color_picker(
                    "Secondary", st.session_state.current_doc.theme.secondary_color
                )
                st.session_state.current_doc.theme.surface_color = st.color_picker(
                    "Surface", st.session_state.current_doc.theme.surface_color
                )

    # 3. Typography
    with tb_col3:
        with st.popover("🔤 Typography", use_container_width=True):
            st.markdown("**Font & Spacing**")
            font_choices = ["Helvetica", "Times-Roman", "Courier"]
            current_font = st.session_state.current_doc.typography.font_family
            font_idx = font_choices.index(current_font) if current_font in font_choices else 0
            chosen_font = st.selectbox("Font Family", font_choices, index=font_idx)
            st.session_state.current_doc.typography.font_family = chosen_font
            st.session_state.current_doc.typography.heading_font = (
                "Times-Bold" if chosen_font == "Times-Roman" else "Courier-Bold" if chosen_font == "Courier" else "Helvetica-Bold"
            )

            st.session_state.current_doc.typography.base_font_size = st.slider(
                "Base Font Size (pt)", 8.5, 13.0, float(st.session_state.current_doc.typography.base_font_size), 0.5
            )
            st.session_state.current_doc.typography.line_height = st.slider(
                "Line Height", 1.2, 1.8, float(st.session_state.current_doc.typography.line_height), 0.05
            )
            st.session_state.current_doc.typography.paragraph_spacing = st.slider(
                "Paragraph Spacing", 4.0, 16.0, float(st.session_state.current_doc.typography.paragraph_spacing), 1.0
            )

    # 4. Page & Margins
    with tb_col4:
        with st.popover("📐 Page & Margins", use_container_width=True):
            st.markdown("**Page Layout**")
            col_m1, col_m2 = st.columns(2)
            with col_m1:
                st.session_state.current_doc.page.size = st.selectbox(
                    "Paper Size", ["A4", "LETTER", "LEGAL"],
                    index=["A4", "LETTER", "LEGAL"].index(st.session_state.current_doc.page.size)
                )
            with col_m2:
                st.session_state.current_doc.page.orientation = st.selectbox(
                    "Orientation", ["portrait", "landscape"],
                    index=["portrait", "landscape"].index(st.session_state.current_doc.page.orientation)
                )

            margin_val = st.slider(
                "Margin Width (pt)", 18.0, 56.0, float(st.session_state.current_doc.page.margin_left), 2.0
            )
            st.session_state.current_doc.page.margin_left = margin_val
            st.session_state.current_doc.page.margin_right = margin_val
            st.session_state.current_doc.page.margin_top = margin_val
            st.session_state.current_doc.page.margin_bottom = margin_val

    # 5. Headers & Borders
    with tb_col5:
        with st.popover("🛡️ Headers & Borders", use_container_width=True):
            st.markdown("**Decor & Running Text**")
            st.session_state.current_doc.decor.has_top_accent_bar = st.checkbox(
                "Top Accent Color Bar", value=st.session_state.current_doc.decor.has_top_accent_bar
            )
            st.session_state.current_doc.decor.has_page_border = st.checkbox(
                "Page Perimeter Border", value=st.session_state.current_doc.decor.has_page_border
            )
            st.session_state.current_doc.header_footer.show_header = st.checkbox(
                "Show Running Header", value=st.session_state.current_doc.header_footer.show_header
            )
            if st.session_state.current_doc.header_footer.show_header:
                st.session_state.current_doc.header_footer.header_left = st.text_input(
                    "Header Left", value=st.session_state.current_doc.header_footer.header_left or ""
                )
                st.session_state.current_doc.header_footer.header_right = st.text_input(
                    "Header Right", value=st.session_state.current_doc.header_footer.header_right or ""
                )

            st.session_state.current_doc.header_footer.show_footer = st.checkbox(
                "Show Running Footer", value=st.session_state.current_doc.header_footer.show_footer
            )
            if st.session_state.current_doc.header_footer.show_footer:
                st.session_state.current_doc.header_footer.footer_left = st.text_input(
                    "Footer Left", value=st.session_state.current_doc.header_footer.footer_left or ""
                )

st.markdown("<div style='height: 6px;'></div>", unsafe_allow_html=True)


# ----------------- MAIN VIEWPORT: 2-COLUMN MODERN LAYOUT -----------------
col_editor, col_viewer = st.columns([1, 1], gap="medium")

# ==================== COLUMN 1: AI ASSISTANT & CONTENT EDITOR ====================
with col_editor:
    tab_assistant, tab_content = st.tabs(["🤖 AI Document Assistant", "📝 Content Editor"])

    # TAB 1: AI DOCUMENT ASSISTANT
    with tab_assistant:
        st.markdown("<p style='font-size: 0.85rem; color: #94A3B8; margin-bottom: 0.75rem;'>Use natural language to draft documents or intelligently refine styling and structure.</p>", unsafe_allow_html=True)

        # Quick Action Shortcuts
        def _run_quick_refine(user_label: str, instruction: str, assistant_reply: str, toast_msg: str, toast_icon: str):
            try:
                service = GeminiDocumentService()
                refined, changes = service.refine_document(st.session_state.current_doc, instruction)
                st.session_state.current_doc = refined
                st.session_state.chat_history.append({"role": "user", "content": user_label, "changes": []})
                st.session_state.chat_history.append({"role": "assistant", "content": assistant_reply, "changes": changes})
                st.toast(toast_msg, icon=toast_icon)
                st.rerun()
            except (GeminiConfigError, GeminiQuotaError, GeminiServiceError) as err:
                st.error(str(err))

        st.markdown("<span style='font-size: 0.78rem; font-weight: 600; color: #F8FAFC;'>Quick Style Shortcuts:</span>", unsafe_allow_html=True)
        col_q1, col_q2 = st.columns(2)
        with col_q1:
            if st.button("✨ Restyle to Emerald Finance", use_container_width=True):
                _run_quick_refine(
                    "Restyle to Emerald Finance",
                    "Change colors to Emerald Finance and add clean table styling",
                    "Applied Emerald Finance theme and refreshed table styling.",
                    "Restyled to Emerald Finance",
                    "✨",
                )

            if st.button("📊 Add 4-Column Metric Table", use_container_width=True):
                _run_quick_refine(
                    "Add 4-column metrics table",
                    "Add a comprehensive 4-column performance comparison table",
                    "Inserted 4-column comparison table.",
                    "Inserted comparison table",
                    "📊",
                )

        with col_q2:
            if st.button("⚖️ Formal Legal (Times-Roman)", use_container_width=True):
                _run_quick_refine(
                    "Make formal legal with Times-Roman and border",
                    "Make it formal with Times-Roman font, slate colors, and a page border",
                    "Switched typography to Times-Roman and enabled perimeter borders.",
                    "Applied formal legal style",
                    "⚖️",
                )

            if st.button("✍️ Add Executive Signature", use_container_width=True):
                st.session_state.current_doc.blocks.append(
                    SignatureBlock(
                        signer_name="Alexander Sterling",
                        signer_title="Managing Director & Chief Executive",
                        organization="Nova Enterprises LLC",
                        date="November 2026"
                    )
                )
                st.session_state.chat_history.append({"role": "assistant", "content": "Added executive signature block.", "changes": ["Inserted SignatureBlock"]})
                st.toast("Added signature block", icon="✍️")
                st.rerun()

        # Chat Stream Display
        st.markdown("<div style='height: 8px;'></div>", unsafe_allow_html=True)
        chat_box = st.container(height=360)
        with chat_box:
            for message in st.session_state.chat_history:
                with st.chat_message(message["role"]):
                    st.write(message["content"])
                    if msg_changes := message.get("changes"):
                        st.caption("✓ " + ", ".join(msg_changes))

        # Chat Input
        prompt = st.chat_input("Provide any draft text or ask AI to restyle layout, colors, margins...")
        if prompt:
            st.session_state.chat_history.append({"role": "user", "content": prompt, "changes": []})
            with st.spinner("DocuCraft AI is designing document layout & typography..."):
                try:
                    service = GeminiDocumentService()
                    is_draft_request = any(w in prompt.lower() for w in ["generate", "create", "draft", "write", "build", "make an invoice", "make a resume"])
                    if is_draft_request and len(prompt.split()) > 4:
                        new_doc, feedback = service.generate_document_from_prompt(prompt)
                        st.session_state.current_doc = new_doc
                        st.session_state.chat_history.append({
                            "role": "assistant",
                            "content": feedback,
                            "changes": ["Synthesized complete document model"]
                        })
                    else:
                        refined_doc, changes = service.refine_document(st.session_state.current_doc, prompt)
                        st.session_state.current_doc = refined_doc
                        st.session_state.chat_history.append({
                            "role": "assistant",
                            "content": f"Applied changes based on: '{prompt}'",
                            "changes": changes
                        })
                    st.rerun()
                except (GeminiConfigError, GeminiQuotaError, GeminiServiceError) as err:
                    st.session_state.chat_history.append({
                        "role": "assistant",
                        "content": f"Error: {err}",
                        "changes": []
                    })
                    st.rerun()

    # TAB 2: CONTENT EDITOR
    with tab_content:
        st.markdown("<p style='font-size: 0.85rem; color: #94A3B8; margin-bottom: 0.75rem;'>Directly edit document headers, metadata, and structural content blocks.</p>", unsafe_allow_html=True)

        meta_col1, meta_col2 = st.columns([2, 1])
        with meta_col1:
            st.session_state.current_doc.title = st.text_input("Document Title", value=st.session_state.current_doc.title)
            st.session_state.current_doc.subtitle = st.text_input("Subtitle", value=st.session_state.current_doc.subtitle or "")
        with meta_col2:
            st.session_state.current_doc.author = st.text_input("Author / Org", value=st.session_state.current_doc.author or "")
            st.session_state.current_doc.date = st.text_input("Date", value=st.session_state.current_doc.date or "")

        st.markdown("---")
        st.markdown("<span style='font-size: 0.82rem; font-weight: 700; color: #F8FAFC;'>Section Content Blocks</span>", unsafe_allow_html=True)

        # Dynamic Section Blocks
        for idx, block in enumerate(st.session_state.current_doc.blocks):
            with st.expander(f"Block #{idx+1} — {block.type.replace('_', ' ').title()}", expanded=False):
                top_c1, top_c2 = st.columns([4, 1])
                with top_c2:
                    if st.button("Delete", key=f"del_blk_{idx}", use_container_width=True):
                        st.session_state.current_doc.blocks.pop(idx)
                        st.toast(f"Removed block #{idx+1}")
                        st.rerun()

                if block.type == "heading":
                    block.text = st.text_input("Heading", value=block.text, key=f"h_txt_{idx}")
                    block.level = st.selectbox("Hierarchy Level", [1, 2, 3], index=block.level - 1, key=f"h_l_{idx}")
                    block.badge = st.text_input("Optional Badge", value=block.badge or "", key=f"h_b_{idx}")
                elif block.type == "paragraph":
                    block.text = st.text_area("Body Text", value=block.text, height=100, key=f"p_txt_{idx}")
                    block.is_lead = st.checkbox("Format as Lead Paragraph", value=block.is_lead, key=f"p_ld_{idx}")
                elif block.type == "stat_cards":
                    st.markdown("**Metric Highlights:**")
                    for card_idx, card in enumerate(block.cards):
                        sc_1, sc_2, sc_3 = st.columns(3)
                        with sc_1:
                            card.label = st.text_input(f"Label {card_idx+1}", value=card.label, key=f"lbl_{idx}_{card_idx}")
                        with sc_2:
                            card.value = st.text_input(f"Value {card_idx+1}", value=card.value, key=f"val_{idx}_{card_idx}")
                        with sc_3:
                            card.subtext = st.text_input(f"Subtext {card_idx+1}", value=card.subtext or "", key=f"sub_{idx}_{card_idx}")
                elif block.type == "callout":
                    block.title = st.text_input("Callout Title", value=block.title or "", key=f"c_t_{idx}")
                    block.text = st.text_area("Callout Message", value=block.text, height=80, key=f"c_b_{idx}")
                    c_options = ["info", "warning", "success", "tip", "quote"]
                    block.callout_type = st.selectbox("Callout Style", c_options, index=c_options.index(block.callout_type), key=f"c_s_{idx}")
                elif block.type == "bullet_list":
                    items_str = st.text_area("List Items (one per line)", value="\n".join(block.items), height=120, key=f"bl_{idx}")
                    block.items = [i.strip() for i in items_str.split("\n") if i.strip()]
                    b_styles = ["bullet", "check", "numbered", "dash"]
                    block.style = st.selectbox("Marker Style", b_styles, index=b_styles.index(block.style), key=f"bl_s_{idx}")
                elif block.type == "table":
                    block.title = st.text_input("Table Title", value=block.title or "", key=f"tb_t_{idx}")
                    hdrs_str = st.text_input("Headers (comma-separated)", value=", ".join(block.headers), key=f"tb_h_{idx}")
                    block.headers = [h.strip() for h in hdrs_str.split(",") if h.strip()]
                    st.caption("Rows are automatically formatted with alternating zebra striping.")
                elif block.type == "signature_block":
                    block.signer_name = st.text_input("Signer Full Name", value=block.signer_name, key=f"sg_n_{idx}")
                    block.signer_title = st.text_input("Official Title", value=block.signer_title, key=f"sg_t_{idx}")
                    block.organization = st.text_input("Organization", value=block.organization or "", key=f"sg_o_{idx}")

        # Add Block Action
        st.markdown("---")
        add_col1, add_col2 = st.columns([3, 1])
        with add_col1:
            elem_choice = st.selectbox(
                "Add Section Element:",
                ["Heading", "Paragraph", "Stat Cards", "Table", "Callout Box", "Bullet List", "Signature Block", "Divider Line"],
                label_visibility="collapsed"
            )
        with add_col2:
            if st.button("➕ Add Element", use_container_width=True):
                if elem_choice == "Heading":
                    st.session_state.current_doc.blocks.append(HeadingBlock(text="New Section Heading", level=2))
                elif elem_choice == "Paragraph":
                    st.session_state.current_doc.blocks.append(ParagraphBlock(text="Enter your paragraph description here."))
                elif elem_choice == "Stat Cards":
                    st.session_state.current_doc.blocks.append(StatCardsBlock(cards=[
                        StatCard(label="Metric A", value="98.5%", subtext="Target Achieved"),
                        StatCard(label="Metric B", value="$2.4M", subtext="Q3 ARR")
                    ]))
                elif elem_choice == "Callout Box":
                    st.session_state.current_doc.blocks.append(CalloutBlock(title="Important Note", text="Please review all terms.", callout_type="tip"))
                elif elem_choice == "Table":
                    st.session_state.current_doc.blocks.append(TableBlock(
                        title="Summary Table",
                        headers=["Deliverable", "Quantity", "Rate", "Total"],
                        rows=[["Cloud Architecture", "40 hrs", "$200", "$8,000"], ["Vector PDF Engine", "20 hrs", "$220", "$4,400"]]
                    ))
                elif elem_choice == "Bullet List":
                    st.session_state.current_doc.blocks.append(BulletListBlock(items=["Key milestone 1", "Key milestone 2"], style="check"))
                elif elem_choice == "Signature Block":
                    st.session_state.current_doc.blocks.append(SignatureBlock(signer_name="Authorized Signer", signer_title="Executive Director", date="November 2026"))
                elif elem_choice == "Divider Line":
                    st.session_state.current_doc.blocks.append(DividerBlock(style="accent", thickness=1.5))
                st.toast(f"Added {elem_choice} element")
                st.rerun()


# ==================== COLUMN 2: VECTOR PDF PREVIEW & EXPORT ====================
with col_viewer:
    st.markdown("""
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem;">
            <span style="font-size: 1rem; font-weight: 700; color: #F8FAFC;">📄 Real-Time PDF Preview</span>
            <span style="font-size: 0.76rem; color: #94A3B8; font-weight: 500;">Vector Quality</span>
        </div>
    """, unsafe_allow_html=True)

    try:
        # Build ReportLab PDF
        generator = PDFGenerator(st.session_state.current_doc)
        pdf_bytes = generator.build_pdf()
        base64_pdf = base64.b64encode(pdf_bytes).decode('utf-8')
        doc_filename = f"{(st.session_state.current_doc.title or 'document').lower().replace(' ', '_')[:30]}.pdf"

        # Action Bar
        dl_col1, dl_col2 = st.columns([2, 1])
        with dl_col1:
            st.download_button(
                label="⬇️ Download PDF Document",
                data=pdf_bytes,
                file_name=doc_filename,
                mime="application/pdf",
                use_container_width=True
            )
        with dl_col2:
            st.markdown(f"""
                <div style="text-align: right; font-size: 0.76rem; color: #94A3B8; padding-top: 8px;">
                    {len(pdf_bytes) / 1024:.1f} KB &bull; {st.session_state.current_doc.page.size}
                </div>
            """, unsafe_allow_html=True)

        # Embedded PDF Viewer
        pdf_html = f'<iframe src="data:application/pdf;base64,{base64_pdf}#toolbar=1&navpanes=0" width="100%" height="760px" type="application/pdf"></iframe>'
        st.markdown(pdf_html, unsafe_allow_html=True)

    except Exception as pdf_err:
        st.error(f"Error compiling vector PDF: {str(pdf_err)}")
