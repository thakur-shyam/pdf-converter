# DocuCraft AI — AI-Powered PDF & Document Automation Platform

An enterprise-grade document automation platform featuring an integrated **Google Gemini AI Chat** assistant. Users can provide unstructured text, rough notes, or design instructions to instantly generate publication-ready, professionally styled PDFs and documents.

The AI intelligently orchestrates **alignment, margins, borders, typography, color palettes, spacing, headings, and overall layout** to ensure polished, structured, and visually balanced output.

---

## 🚀 Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | Next.js 14, React 18, Tailwind CSS | High-performance interactive UI, live canvas editor, responsive preview |
| **Backend** | Python 3.14, FastAPI, Uvicorn | REST API for AI orchestration and PDF rendering |
| **PDF Engine** | ReportLab Platypus & Custom Numbered Canvas | Vector PDF generation, page numbering, running headers and footers |
| **Runtime & PM** | Bun 1.4.5 | JavaScript runtime and package manager |
| **AI Integration** | Google Gemini API (`gemini-flash-lite`, `gemini-3.8-flash`) | Natural language processing, layout generation, typography selection, document editing |

---

## ✨ Core Capabilities

### 1. 🤖 Integrated AI Chat Assistant

- **Natural Language Document Generation:** Convert rough notes, drafts, contract clauses, and invoice items into structured documents.
- **Conversational Refinement:** Modify documents using natural language instructions.

**Example AI Commands:**

- "Switch color theme to Emerald Finance and tighten margins."
- "Make it formal with Times-Roman and add a page border."
- "Add a 4-column financial metrics table and executive signature block."
- "Convert this into a sleek 1-page tech resume."

### 2. 🎨 Intelligent Layout & Typography Engine

**Typography & Font Pairing**
- Modern sans-serif fonts (Helvetica).
- Formal serif fonts (Times-Roman).
- Technical monospace fonts (Courier).
- Dynamic typography scaling for titles, H1-H3 headings, paragraphs, and captions.

**Dynamic Color Harmonies**

Pre-designed color palettes:

- Corporate Navy
- Emerald Finance
- Indigo Tech
- Crimson Legal
- Minimal Charcoal
- Warm Terracotta

Also supports custom HEX color selection.

**Adaptive Spacing & Margins**

- Compact: 24pt
- Balanced: 38pt
- Generous: 52pt
- Line height multipliers: 1.2x – 1.8x.

**Decor & Accents**

- Toggleable colored top accent bar.
- Perimeter page borders.
- Running headers and footers.
- Dynamic "Page X of Y" page numbering.

### 3. 📝 Live Interactive Document Canvas

**Direct WYSIWYG In-Place Editing**

Click directly on titles, subtitles, paragraphs, table cells, bullet points, and stat cards to edit content with instant feedback.

**Block Management**

Add, delete, and reorder different content blocks:

- **Headings:** H1 to H3 with optional badges and subtitles.
- **Paragraphs:** Lead and body text with left, center, right, and justified alignment.
- **Stat / Metric Cards:** Highlight important KPIs with subtext and color accents.
- **Tables:** Striped, bordered tables with custom column alignment and headers.
- **Callout & Alert Boxes:** Info, Warning, Success, Tip, and Quote variants.
- **Key-Value Grids:** Multi-column structured summaries.
- **Bullet & Numbered Lists:** Checkmarks, bullets, and numbered formats.
- **Signatures:** Signer name, title, organization, and timestamp.
- **Dividers:** Solid, dashed, and accent styles.

### 4. 📄 High-Fidelity PDF Preview & Export

- **Vector PDF Compilation:** Generates native vector PDFs with accurate margins, table grids, headers, and footers.
- **Interactive PDF Viewer:** Embedded preview modal to inspect documents before downloading.
- **Direct Download:** One-click PDF export with success feedback.

### 5. 📑 Pre-Engineered Starter Presets

**Executive Strategy Report**
- Board-ready quarterly briefing.
- Financial stat cards and tables.
- Executive signature section.

**Staff Systems Architect Resume**
- Professional resume layout.
- Contact information grid.
- Technical proficiency and career history.

**Commercial Services Invoice**
- Itemized line items.
- Tax calculations.
- Payment terms and wire transfer instructions.

**Mutual Non-Disclosure Agreement (NDA)**
- Formal legal document.
- Numbered clauses.
- Dual signatory sections.

---

## 🏃 Quick Start Guide

### Option 1: Run via Streamlit (Easiest)

Run the following command from the project root:

```bash
python -m streamlit run app.py
```

Or double-click `run_streamlit.bat` on Windows.

Open your browser at:

```text
http://localhost:8501
```

The Streamlit application provides:

- Integrated Gemini AI Chat.
- WYSIWYG Content Blocks Editor.
- Live styling toolbar.
- Document customization.
- Embedded vector PDF preview.

### Option 2: Run Full Next.js & FastAPI Stack

**Using Windows:**

Double-click `run_dev.bat` or execute:

```powershell
.\start.ps1
```

### Start Services Individually

**1. Start the FastAPI Backend**

```powershell
cd backend
python run.py
```

Backend API:

```text
http://localhost:8000
```

Interactive API documentation:

```text
http://localhost:8000/docs
```

**2. Start the Next.js Frontend**

Open another terminal:

```powershell
cd frontend
bun install
bun run dev
```

Open your browser:

```text
http://localhost:3000
```

---

## ⚙️ Environment Configuration

Create a `.env` file inside the `backend/` directory.

```env
GEMINI_API_KEY=your_gemini_api_key_here
HOST=0.0.0.0
PORT=8000
```

**Important:**
- Replace the placeholder with your actual Gemini API key.
- Never upload `.env` or private credentials to GitHub.
- Keep API keys securely stored in environment variables.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + P` / `Cmd + P` | Open high-resolution PDF preview |
| `Ctrl + S` / `Cmd + S` | Export and download compiled PDF |
| `Ctrl + Z` / `Cmd + Z` | Undo last document modification |
| `Ctrl + Y` / `Cmd + Y` | Redo document modification |

---

## 📁 Project Architecture

```text
pdf-converter/
│
├── backend/
│   ├── main.py
│   ├── document_schema.py
│   ├── pdf_generator.py
│   ├── gemini_service.py
│   ├── templates.py
│   ├── run.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── ChatSidebar.tsx
│   │   ├── DocumentCanvas.tsx
│   │   ├── StyleToolbar.tsx
│   │   ├── PdfPreviewModal.tsx
│   │   ├── TemplateSelector.tsx
│   │   └── SettingsModal.tsx
│   │
│   ├── lib/
│   │   ├── types.ts
│   │   ├── api.ts
│   │   └── defaultDocs.ts
│   │
│   ├── package.json
│   └── tailwind.config.js
│
├── .streamlit/
│   └── config.toml
│
├── app.py
├── run_dev.bat
├── run_streamlit.bat
├── start.ps1
├── stop.bat
├── stop.ps1
├── .gitignore
└── README.md
```

---

## 🔐 Security

- API keys are stored in environment variables.
- Sensitive configuration files are excluded from Git.
- Private API keys are never exposed in frontend code.
- Backend handles secure Gemini API communication.

---

## 🎯 Project Goal

DocuCraft AI aims to simplify professional document creation by combining artificial intelligence, intelligent formatting, interactive editing, and high-quality PDF generation into one platform.

**DocuCraft AI — Transforming ideas into professionally designed documents with AI.**