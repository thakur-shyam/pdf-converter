# DocuCraft AI — AI-Powered PDF & Document Automation Platform

An enterprise-grade document automation platform featuring an integrated **Google Gemini AI Chat** assistant. Users can provide any unstructured text, rough notes, or design instructions to instantly generate publication-ready, professionally styled PDFs and documents.

The AI intelligently orchestrates **alignment, margins, borders, typography, color palettes, spacing, headings, and overall layout** to ensure polished, structured, and visually balanced output.

---

## 🚀 Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | **Next.js 14**, React 18, Tailwind CSS | High-performance interactive UI, live canvas editor, responsive preview |
| **Backend** | **Python 3.14**, **FastAPI**, Uvicorn | High-throughput REST API for AI orchestration and PDF vector rendering |
| **PDF Engine** | **ReportLab Platypus** & Custom Numbered Canvas | Pixel-perfect vector PDF compilation, multi-pass page numbering, running headers & footers |
| **Runtime & PM** | **Bun 1.4.5** | Ultra-fast JavaScript runtime & package manager for frontend execution |
| **AI Integration** | **Google Gemini API** (`gemini-flash-lite`, `gemini-3.8-flash`) | Natural language layout synthesis, smart typography selection, conversational document editing |

---

## ✨ Core Capabilities

### 1. 🤖 Integrated AI Chat Assistant
- **Natural Language Document Generation**: Provide any draft, notes, contract clauses, or invoice items to automatically synthesize a structured document model.
- **Conversational Refinement**: Instruct the AI in natural language, for example:
  - *"Switch color theme to Emerald Finance and tighten margins"*
  - *"Make it formal with Times-Roman and add a page border"*
  - *"Add a 4-column financial metrics table and executive signature block"*
  - *"Convert this into a sleek 1-page tech resume"*

### 2. 🎨 Intelligent Layout & Typography Engine
- **Typography & Font Pairing**: Supports modern sans-serif (*Helvetica*), formal serif (*Times New Roman*), and code/technical monospace (*Courier*), with dynamic scaling for titles, H1-H3 headings, lead paragraphs, and captions.
- **Dynamic Color Harmonies**: Pre-tuned palettes including *Corporate Navy*, *Emerald Finance*, *Indigo Tech*, *Crimson Legal*, *Minimal Charcoal*, and *Warm Terracotta*, plus direct custom hex color pickers.
- **Adaptive Spacing & Margins**: Configurable margins (Compact 24pt, Balanced 38pt, Generous 52pt) and line height multipliers (1.2x – 1.8x).
- **Decor & Accents**: Toggleable colored top accent bar, perimeter page borders, and running headers/footers with dynamic `"Page X of Y"` page count computation.

### 3. 📝 Live Interactive Document Canvas
- **Direct WYSIWYG In-Place Editing**: Click directly on any title, subtitle, paragraph, table cell, bullet point, or stat card to edit text with instant feedback.
- **Block Management**: Add, delete, and reorder content blocks:
  - Headings (H1 to H3 with optional badges and subtitles)
  - Lead & Body Paragraphs (supports left, center, right, and justified alignment)
  - Stat / Metric Cards (highlight key KPIs with subtext and color accents)
  - Tables (striped, bordered, with custom column alignment and headers)
  - Callout & Alert Boxes (Info, Warning, Success, Tip, and Quote variants)
  - Key-Value Grids (multi-column structured summaries)
  - Bullet & Numbered Lists (with checkmarks, bullets, and numbers)
  - Signatures (signer name, title, organization, and timestamp)
  - Dividers (solid, dashed, accent)

### 4. 📄 High-Fidelity PDF Preview & Export
- **Vector PDF Compilation**: Generates native vector PDFs with exact margins, table grids, headers, and footers.
- **Interactive PDF Viewer**: Embedded modal preview to inspect page layout before downloading.
- **Direct Download**: One-click download with celebratory feedback.

### 5. 📑 Pre-Engineered Starter Presets
- **Executive Strategy Report**: Board-ready quarterly briefing with financial stat cards, tables, and signature.
- **Staff Systems Architect Resume**: High-impact resume with contact grid, technical proficiency bullets, and career history.
- **Commercial Services Invoice**: Itemized line items, tax calculations, payment terms, and wire transfer instructions.
- **Mutual Non-Disclosure Agreement (NDA)**: Formal legal instrument with numbered clauses and dual signatories.

---

## 🏃 Quick Start Guide

### Option 1: Run via Streamlit (Terminal / Browser - Easiest & Single Command)
Simply run from your terminal:
```bash
python -m streamlit run app.py
```
Or double-click `run_streamlit.bat` on Windows.
> The Streamlit platform will open at `http://localhost:8501` featuring the integrated Gemini AI Chat, WYSIWYG Content Blocks Editor, live styling toolbar, and high-fidelity embedded vector PDF preview!

---

### Option 2: Run Full Next.js & FastAPI Stack
Double-click `run_dev.bat` or run in PowerShell:
```powershell
.\start.ps1
```

### 2. Or Start Services Individually

#### Start the FastAPI Backend:
```powershell
cd backend
python run.py
```
> The API will be active at `http://localhost:8000`. You can explore the interactive OpenAPI documentation at `http://localhost:8000/docs`.

#### Start the Next.js Frontend with Bun:
```powershell
cd frontend
bun run dev
```
> Open your browser at `http://localhost:3000`.

---

## ⚙️ Environment Configuration

In `backend/.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
HOST=0.0.0.0
PORT=8000
```
> The platform also features an in-app **Settings Modal** where you can update or test your Gemini API Key directly from the UI.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl` + `P` / `Cmd` + `P` | Open High-Resolution PDF Preview |
| `Ctrl` + `S` / `Cmd` + `S` | Export & Download Compiled PDF |
| `Ctrl` + `Z` / `Cmd` + `Z` | Undo last document modification |
| `Ctrl` + `Y` / `Cmd` + `Y` | Redo document modification |

---

## 📁 Project Architecture

```
pdf converter/
├── backend/
│   ├── .env                     # Environment variables (Gemini API key, port)
│   ├── main.py                  # FastAPI application & route endpoints
│   ├── document_schema.py       # Pydantic schema for DocumentModel & styling
│   ├── pdf_generator.py         # ReportLab Platypus vector PDF rendering engine
│   ├── gemini_service.py        # Google Gemini AI integration & style orchestration
│   ├── templates.py             # Pre-engineered starter templates
│   ├── run.py                   # Server startup script
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── layout.tsx           # Next.js root layout
│   │   ├── page.tsx             # Main application orchestrator
│   │   └── globals.css          # Tailwind CSS styles & custom scrollbars
│   ├── components/
│   │   ├── ChatSidebar.tsx      # Integrated Gemini AI chat copilot
│   │   ├── DocumentCanvas.tsx   # Visual document canvas with inline WYSIWYG editing
│   │   ├── StyleToolbar.tsx     # Typography, margins, borders, and color theme controls
│   │   ├── PdfPreviewModal.tsx  # Compiled PDF viewer iframe & download action
│   │   ├── TemplateSelector.tsx # Starter document presets drawer
│   │   └── SettingsModal.tsx    # API key manager & health status
│   ├── lib/
│   │   ├── types.ts             # TypeScript definitions matching DocumentModel
│   │   ├── api.ts               # Backend API client functions
│   │   └── defaultDocs.ts       # Initial demo documents
│   ├── package.json             # Bun / Node package configuration
│   └── tailwind.config.js
├── run_dev.bat                  # Windows batch launcher
├── start.ps1                    # PowerShell launcher
└── README.md                    # Project documentation
```
#   p d f - c o n v e r t e r  
 