"""
Pre-engineered professional document templates with optimal layouts, typography, and color schemes.
"""

from document_schema import (
    DocumentModel, PageSettings, ThemeSettings, TypographySettings,
    HeaderFooterSettings, DecorSettings, HeadingBlock, ParagraphBlock,
    BulletListBlock, KeyValueGridBlock, KeyValueItem, TableBlock,
    CalloutBlock, StatCardsBlock, StatCard, SignatureBlock, DividerBlock
)


def get_executive_report_template() -> DocumentModel:
    return DocumentModel(
        id="tpl_exec_report",
        title="Q3 Strategic Growth & Market Analysis",
        subtitle="Comprehensive Performance Review and Forward Outlook",
        doc_type="report",
        author="Strategic Planning Group",
        date="November 2026",
        version="v2.4",
        page=PageSettings(size="A4", orientation="portrait", margin_top=40, margin_bottom=40, margin_left=44, margin_right=44),
        theme=ThemeSettings(
            primary_color="#0f2b48",      # Deep Navy
            secondary_color="#2563eb",    # Cobalt Blue
            accent_color="#0d9488",       # Emerald Teal
            text_color="#1e293b",         # Slate 800
            heading_color="#0a192f",      # Darkest Navy
            background_color="#ffffff",
            surface_color="#f1f5f9",      # Light Slate tint
            border_color="#cbd5e1"
        ),
        typography=TypographySettings(
            font_family="Helvetica",
            heading_font="Helvetica-Bold",
            base_font_size=10.0,
            line_height=1.45,
            paragraph_spacing=9.0,
            heading_scale=1.35
        ),
        header_footer=HeaderFooterSettings(
            show_header=True,
            header_left="CONFIDENTIAL: EXECUTIVE BOARD BRIEF",
            header_right="NOV 2026",
            header_rule=True,
            show_footer=True,
            footer_left="Apex Global Corporation",
            footer_center="Page {page} of {total}",
            footer_right="Internal Distribution Only",
            footer_rule=True
        ),
        decor=DecorSettings(has_top_accent_bar=True, top_bar_height=5.0, top_bar_color="#0f2b48", has_page_border=False),
        blocks=[
            HeadingBlock(text="Executive Overview", level=1, badge="STRATEGIC SUMMARY"),
            ParagraphBlock(
                text="During the third quarter of 2026, enterprise operations experienced rapid expansion across core SaaS offerings and automated document pipeline workflows. Overall recurring revenue increased by 38.4% year-over-year, driven primarily by enterprise adoption of automated AI document pipelines.",
                is_lead=True
            ),
            StatCardsBlock(cards=[
                StatCard(label="Gross Revenue", value="$14.2M", subtext="+38.4% YoY Growth", color="#0d9488"),
                StatCard(label="Active Enterprise Seats", value="184,200", subtext="+22.1% net new", color="#2563eb"),
                StatCard(label="Document Workflows", value="3.8M / mo", subtext="99.98% SLA", color="#0f2b48"),
                StatCard(label="Net Retention Rate", value="134%", subtext="Top decile SaaS", color="#059669")
            ]),
            HeadingBlock(text="Financial Highlights & Segment Breakdown", level=2),
            TableBlock(
                title="Segment Performance Breakdown (USD Thousands)",
                headers=["Business Unit", "Q3 Actual", "Q3 Target", "Variance (%)", "Annual Forecast"],
                rows=[
                    ["AI Document Automation", "$6,420", "$5,800", "+10.7%", "$24,500"],
                    ["Enterprise Cloud Workflow", "$4,150", "$4,000", "+3.8%", "$16,200"],
                    ["API Integrations & SDKs", "$2,380", "$2,100", "+13.3%", "$9,100"],
                    ["Professional Services", "$1,250", "$1,300", "-3.8%", "$4,900"]
                ],
                alignments=["left", "right", "right", "center", "right"],
                striped=True
            ),
            CalloutBlock(
                title="Strategic Recommendation",
                text="Accelerate R&D investment into multimodal layout comprehension and real-time collaborative document streaming. Current customer pipeline indicates a 2.4x surge in enterprise demand for automated contracts and compliance documents by Q1 2027.",
                callout_type="tip"
            ),
            HeadingBlock(text="Key Execution Milestones", level=2),
            BulletListBlock(
                items=[
                    "Completed SOC 2 Type II audit and ISO 27001 recertification with zero non-conformances.",
                    "Deployed ultra-low-latency document generation microservice across 4 global edge regions.",
                    "Launched self-serve developer portal with instant API key onboarding and live interactive preview.",
                    "Secured 14 new Fortune 500 enterprise multi-year subscription agreements."
                ],
                style="check"
            ),
            DividerBlock(style="accent", thickness=1.5),
            SignatureBlock(
                signer_name="Dr. Eleanor Vance",
                signer_title="Chief Strategy Officer",
                organization="Apex Global Technologies",
                date="November 21, 2026"
            )
        ]
    )


def get_modern_resume_template() -> DocumentModel:
    return DocumentModel(
        id="tpl_resume",
        title="Marcus Sterling",
        subtitle="Senior Staff AI Engineer & Systems Architect",
        doc_type="resume",
        author="Marcus Sterling",
        date="2026",
        page=PageSettings(size="A4", orientation="portrait", margin_top=32, margin_bottom=32, margin_left=36, margin_right=36),
        theme=ThemeSettings(
            primary_color="#1e1e2f",      # Charcoal Violet
            secondary_color="#6366f1",    # Indigo Accent
            accent_color="#4f46e5",       # Deep Indigo
            text_color="#334155",         # Slate 700
            heading_color="#0f172a",      # Midnight
            background_color="#ffffff",
            surface_color="#f8fafc",
            border_color="#e2e8f0"
        ),
        typography=TypographySettings(
            font_family="Helvetica",
            heading_font="Helvetica-Bold",
            base_font_size=9.5,
            line_height=1.4,
            paragraph_spacing=6.0,
            heading_scale=1.25
        ),
        header_footer=HeaderFooterSettings(show_header=False, show_footer=False),
        decor=DecorSettings(has_top_accent_bar=True, top_bar_height=4.0, top_bar_color="#6366f1", has_page_border=False),
        blocks=[
            HeadingBlock(text="Contact & Profile", level=2),
            KeyValueGridBlock(
                items=[
                    KeyValueItem(key="Email", value="m.sterling@engineer.io"),
                    KeyValueItem(key="Phone", value="+1 (415) 890-2341"),
                    KeyValueItem(key="Location", value="San Francisco, CA"),
                    KeyValueItem(key="GitHub / Portfolio", value="github.com/msterling-ai")
                ],
                columns=2
            ),
            DividerBlock(style="solid", thickness=1.0),
            HeadingBlock(text="Professional Summary", level=2),
            ParagraphBlock(
                text="Results-driven Systems Architect with 10+ years architecting distributed inference engines, real-time document intelligence platforms, and high-throughput Python/FastAPI microservices. Pioneered generative layout engines supporting millions of automated publications monthly.",
                is_lead=False
            ),
            HeadingBlock(text="Core Technical Proficiencies", level=2),
            BulletListBlock(
                items=[
                    "Languages & Frameworks: Python (FastAPI, PyTorch, ReportLab, Celery), TypeScript (Next.js, React), Bun, Rust",
                    "AI & LLMs: Gemini Pro/Flash API, RAG Architecture, Structured Output Optimization, Prompt Evaluation",
                    "Cloud & DevOps: Docker, Kubernetes, AWS (Lambda, ECS, S3), Terraform, CI/CD GitHub Actions",
                    "Databases & Protocols: PostgreSQL, Redis, Qdrant Vector Store, gRPC, WebSockets"
                ],
                style="bullet"
            ),
            HeadingBlock(text="Work Experience", level=2),
            ParagraphBlock(
                text="Staff AI Engineer — Synthetix Cloud Platforms (2023 - Present)\nLed engineering of next-generation document generation clusters servicing 20,000+ business users. Decreased PDF compilation latency from 1.8s to 240ms through vectorized layout pipelines. Spearheaded multimodal LLM extraction workflows saving $1.2M annually in manual processing.",
                is_lead=False
            ),
            ParagraphBlock(
                text="Lead Backend Engineer — DocuVerse Technologies (2020 - 2023)\nDesigned event-driven backend utilizing FastAPI, Redis queues, and distributed workers. Managed team of 8 engineers delivering 99.99% uptime across critical financial document pipelines.",
                is_lead=False
            ),
            HeadingBlock(text="Education & Certifications", level=2),
            KeyValueGridBlock(
                items=[
                    KeyValueItem(key="M.S. Computer Science", value="Stanford University (2018-2020)"),
                    KeyValueItem(key="B.S. Software Engineering", value="UC Berkeley (2014-2018)"),
                    KeyValueItem(key="AWS Certified Solutions Architect", value="Professional Level (2024-2027)"),
                    KeyValueItem(key="Honors", value="Summa Cum Laude, Dean's Honors List")
                ],
                columns=2
            )
        ]
    )


def get_invoice_template() -> DocumentModel:
    return DocumentModel(
        id="tpl_invoice",
        title="COMMERCIAL INVOICE",
        subtitle="INV-2026-0894",
        doc_type="invoice",
        author="Nova Cloud Solutions LLC",
        date="November 21, 2026",
        page=PageSettings(size="A4", orientation="portrait", margin_top=36, margin_bottom=36, margin_left=40, margin_right=40),
        theme=ThemeSettings(
            primary_color="#047857",      # Emerald Green
            secondary_color="#10b981",    # Light Emerald
            accent_color="#f59e0b",       # Amber
            text_color="#1f2937",
            heading_color="#064e3b",      # Forest Green
            background_color="#ffffff",
            surface_color="#f0fdf4",
            border_color="#d1fae5"
        ),
        typography=TypographySettings(
            font_family="Helvetica",
            heading_font="Helvetica-Bold",
            base_font_size=10.0,
            line_height=1.45,
            paragraph_spacing=7.0
        ),
        header_footer=HeaderFooterSettings(
            show_header=True,
            header_left="Nova Cloud Solutions LLC",
            header_right="TAX ID: US-94-3829104",
            header_rule=True,
            show_footer=True,
            footer_left="Payment Due within 30 days of issuance",
            footer_center="Thank you for your business!",
            footer_right="Page {page} of {total}",
            footer_rule=True
        ),
        decor=DecorSettings(has_top_accent_bar=True, top_bar_height=6.0, top_bar_color="#047857", has_page_border=True, page_border_color="#a7f3d0"),
        blocks=[
            HeadingBlock(text="Billing Information", level=2),
            KeyValueGridBlock(
                items=[
                    KeyValueItem(key="Billed To", value="Meridian Global Retail Corp"),
                    KeyValueItem(key="Invoice Date", value="November 21, 2026"),
                    KeyValueItem(key="Contact", value="accounting@meridianglobal.com"),
                    KeyValueItem(key="Payment Due", value="December 21, 2026"),
                    KeyValueItem(key="Billing Address", value="750 Innovation Way, Suite 400, Austin, TX"),
                    KeyValueItem(key="Payment Terms", value="Net 30 Days (Direct Wire / ACH)")
                ],
                columns=2
            ),
            DividerBlock(style="solid", thickness=1.0),
            HeadingBlock(text="Itemized Services & Deliverables", level=2),
            TableBlock(
                title="Billable Line Items",
                headers=["Item Description", "Qty / Hours", "Unit Rate ($)", "Total Amount ($)"],
                rows=[
                    ["AI Document Pipeline Architecture Consulting", "40 hrs", "$220.00", "$8,800.00"],
                    ["FastAPI Microservices Implementation & Hardening", "65 hrs", "$195.00", "$12,675.00"],
                    ["ReportLab PDF Vector Rendering Engine Integration", "30 hrs", "$210.00", "$6,300.00"],
                    ["Enterprise Single Sign-On & RBAC Setup", "15 hrs", "$180.00", "$2,700.00"],
                    ["Dedicated High-Throughput Cloud Cluster Setup", "1 unit", "$3,500.00", "$3,500.00"]
                ],
                alignments=["left", "center", "right", "right"],
                striped=True
            ),
            TableBlock(
                title="Invoice Summary",
                headers=["Summary Metric", "Amount (USD)"],
                rows=[
                    ["Subtotal", "$33,975.00"],
                    ["Applicable Sales Tax (8.25%)", "$2,802.94"],
                    ["Applied Enterprise Discount (5%)", "-$1,698.75"],
                    ["TOTAL BALANCE DUE", "$35,079.19"]
                ],
                alignments=["left", "right"],
                striped=False
            ),
            CalloutBlock(
                title="Wire Transfer & ACH Payment Instructions",
                text="Bank Name: Silicon Valley Premier Commercial Bank\nAccount Name: Nova Cloud Solutions LLC\nRouting Number (ABA): 121000358\nAccount Number: 9840284719\nSwift Code: SVPCUS6S",
                callout_type="info"
            )
        ]
    )


def get_nda_contract_template() -> DocumentModel:
    return DocumentModel(
        id="tpl_nda",
        title="MUTUAL NON-DISCLOSURE AGREEMENT",
        subtitle="Standard Legal Protection Instrument",
        doc_type="contract",
        author="Legal Operations Department",
        date="November 2026",
        page=PageSettings(size="A4", orientation="portrait", margin_top=44, margin_bottom=44, margin_left=48, margin_right=48),
        theme=ThemeSettings(
            primary_color="#334155",      # Slate 700
            secondary_color="#475569",
            accent_color="#2563eb",
            text_color="#1e293b",
            heading_color="#0f172a",
            background_color="#ffffff",
            surface_color="#f8fafc",
            border_color="#cbd5e1"
        ),
        typography=TypographySettings(
            font_family="Times-Roman",
            heading_font="Times-Bold",
            base_font_size=10.5,
            line_height=1.5,
            paragraph_spacing=10.0,
            heading_scale=1.2
        ),
        header_footer=HeaderFooterSettings(
            show_header=True,
            header_left="MUTUAL NON-DISCLOSURE AGREEMENT",
            header_right="LEG-NDA-2026",
            header_rule=True,
            show_footer=True,
            footer_left="Confidential & Legally Binding",
            footer_center="Page {page} of {total}",
            footer_right="Initials: _______",
            footer_rule=True
        ),
        decor=DecorSettings(has_top_accent_bar=False, has_page_border=True, page_border_width=1.0, page_border_color="#94a3b8"),
        blocks=[
            ParagraphBlock(
                text="This Mutual Non-Disclosure Agreement (the 'Agreement') is entered into as of the date signed below (the 'Effective Date'), by and between Party A and Party B (each a 'Party' and collectively the 'Parties'), for the purpose of preventing the unauthorized disclosure of Confidential Information as contemplated herein.",
                is_lead=True
            ),
            HeadingBlock(text="1. Definition of Confidential Information", level=2),
            ParagraphBlock(
                text="For purposes of this Agreement, 'Confidential Information' includes all proprietary technical, financial, operational, or business information disclosed by one Party to the other Party, whether orally, in writing, electronically, or through observation, that is marked or identified as proprietary or confidential, or that reasonably ought to be understood as confidential given the nature of the information.",
                is_lead=False
            ),
            HeadingBlock(text="2. Obligations of Receiving Party", level=2),
            BulletListBlock(
                items=[
                    "Maintain the strict confidentiality of the Disclosing Party's Confidential Information with at least the same degree of care used for its own confidential assets, but not less than reasonable care.",
                    "Not disclose any Confidential Information to any third party without prior express written authorization.",
                    "Limit disclosure strictly to employees, contractors, and legal advisors who have a verifiable need to know.",
                    "Promptly notify the Disclosing Party in writing upon discovery of any suspected unauthorized access or disclosure."
                ],
                style="numbered"
            ),
            HeadingBlock(text="3. Term and Termination", level=2),
            ParagraphBlock(
                text="This Agreement and the obligations hereunder shall remain in full force and effect for a term of three (3) years from the Effective Date, after which the Receiving Party's obligations of confidentiality shall survive for an additional period of two (2) years regarding all trade secrets.",
                is_lead=False
            ),
            HeadingBlock(text="4. Governing Law and Jurisdiction", level=2),
            ParagraphBlock(
                text="This Agreement shall be governed and interpreted in accordance with the laws of the State of Delaware, without regard to principles of conflict of laws. Any dispute arising out of this Agreement shall be brought exclusively in the state or federal courts located within Wilmington, Delaware.",
                is_lead=False
            ),
            DividerBlock(style="solid", thickness=1.2),
            HeadingBlock(text="Signatures & Execution", level=2),
            SignatureBlock(
                signer_name="Alexander Hayes",
                signer_title="Authorized Representative, Party A",
                organization="Veritas Enterprise Systems Inc.",
                date="November 21, 2026"
            ),
            SignatureBlock(
                signer_name="Sarah Jenkins, Esq.",
                signer_title="Managing Director, Party B",
                organization="Horizon Capital Ventures LLC",
                date="November 21, 2026"
            )
        ]
    )


ALL_TEMPLATES = {
    "executive_report": get_executive_report_template,
    "resume": get_modern_resume_template,
    "invoice": get_invoice_template,
    "nda": get_nda_contract_template,
}
