# DocuCraft AI – AI-Powered PDF & Document Automation

DocuCraft AI is an AI-powered document automation platform integrated with Google Gemini. It transforms rough notes, plain text, and user instructions into professionally formatted PDF documents with intelligent layouts, typography, colors, and spacing.

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React 18, Tailwind CSS |
| Backend | Python 3.14, FastAPI, Uvicorn |
| PDF Engine | ReportLab Platypus |
| AI Integration | Google Gemini API |
| Runtime | Bun |

## ✨ Key Features

### 🤖 AI Document Assistant
- Generate documents using natural language.
- Edit and refine documents through AI chat.
- Automatically organize unstructured content.

### 🎨 Smart Styling & Layout
- Multiple professional color themes.
- Custom fonts, typography, and alignment.
- Adjustable margins, spacing, and borders.
- Headers, footers, and page numbering.

### 📝 Interactive Document Editor
- Edit content directly on the document canvas.
- Add, delete, and reorder content blocks.
- Support for headings, paragraphs, tables, lists, and signatures.

### 📄 PDF Preview & Export
- High-quality vector PDF generation.
- Live document preview.
- One-click PDF download.

### 📑 Document Templates
- Executive Reports
- Professional Resumes
- Business Invoices
- Non-Disclosure Agreements (NDA)

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/thakur-shyam/pdf-converter.git
cd "pdf converter"
```

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file inside the backend folder:

```env
GEMINI_API_KEY=your_gemini_api_key
HOST=0.0.0.0
PORT=8000
```

### 3. Frontend Setup

```bash
cd frontend
bun install
```

### 4. Run the Application

**Option 1 – Streamlit**

From the project root:

```bash
python -m streamlit run app.py
```

Or run `run_streamlit.bat` on Windows.

**Option 2 – Full Stack Application**

Start the backend:

```bash
cd backend
python run.py
```

Start the frontend in another terminal:

```bash
cd frontend
bun run dev
```

## 🌐 Application URLs

| Service | URL |
|---|---|
| Streamlit | http://localhost:8501 |
| Next.js | http://localhost:3000 |
| FastAPI | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| Ctrl + P | PDF Preview |
| Ctrl + S | Export PDF |
| Ctrl + Z | Undo |
| Ctrl + Y | Redo |

## 🔐 Security

- Store API keys in environment variables.
- Never commit `.env` files or credentials.
- Keep private API keys on the backend.

---

**DocuCraft AI** – Transforming ideas into professionally designed documents with AI.