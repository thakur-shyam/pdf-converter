"""
FastAPI Backend Application for AI-Powered PDF & Document Automation Platform.
"""

import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from document_schema import (
    DocumentModel, GenerateDocRequest, GenerateDocResponse,
    ChatRequest
)
from pdf_generator import PDFGenerator
from gemini_service import (
    GeminiDocumentService,
    GeminiConfigError,
    GeminiQuotaError,
    GeminiServiceError,
)
import templates

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

app = FastAPI(
    title="AI PDF Automation Engine",
    description="Next-generation API for generating and customizing publication-grade PDFs with Gemini AI",
    version="1.0.0"
)

# Enable CORS for local Next.js frontend
allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
frontend_origin = os.getenv("FRONTEND_ORIGIN", "").strip()
if frontend_origin:
    allowed_origins.append(frontend_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.get("/api/health")
def health_check():
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    return {
        "status": "healthy",
        "gemini_connected": bool(gemini_key),
        "version": "1.0.0",
    }


@app.get("/api/templates")
def list_templates():
    return {
        "templates": [
            {
                "id": "executive_report",
                "name": "Executive Strategy Report",
                "category": "Corporate",
                "description": "Board-ready quarterly report with financial tables, stat cards, and metrics.",
                "color": "#0f2b48"
            },
            {
                "id": "resume",
                "name": "Staff Systems Architect Resume",
                "category": "Career",
                "description": "High-impact tech resume with key-value grid, proficiency badges, and clean hierarchy.",
                "color": "#4f46e5"
            },
            {
                "id": "invoice",
                "name": "Commercial Services Invoice",
                "category": "Finance",
                "description": "Billed deliverables, itemized rates, taxes, wire instructions, and payment summary.",
                "color": "#047857"
            },
            {
                "id": "nda",
                "name": "Mutual Non-Disclosure Agreement",
                "category": "Legal",
                "description": "Formal legal contract with dual-party signature blocks, numbered clauses, and border.",
                "color": "#334155"
            }
        ]
    }


@app.get("/api/templates/{template_id}")
def get_template(template_id: str):
    tpl_fn = templates.ALL_TEMPLATES.get(template_id)
    if not tpl_fn:
        raise HTTPException(status_code=404, detail="Template not found")
    return tpl_fn()


@app.post("/api/generate", response_model=GenerateDocResponse)
def generate_document(req: GenerateDocRequest):
    service = GeminiDocumentService()
    try:
        doc, msg = service.generate_document_from_prompt(req.prompt, req.style_preference)
        return GenerateDocResponse(
            message=msg,
            document=doc,
            applied_changes=["Synthesized structured layout and styling rules from prompt"]
        )
    except GeminiConfigError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except GeminiQuotaError as e:
        raise HTTPException(status_code=429, detail=str(e))
    except GeminiServiceError as e:
        raise HTTPException(status_code=502, detail=str(e))


@app.post("/api/chat", response_model=GenerateDocResponse)
def chat_and_refine(req: ChatRequest):
    service = GeminiDocumentService()
    current_doc = req.current_document or templates.get_executive_report_template()
    try:
        refined_doc, changes = service.refine_document(current_doc, req.instruction)
        return GenerateDocResponse(
            message=f"Applied modifications based on: '{req.instruction}'",
            document=refined_doc,
            applied_changes=changes
        )
    except GeminiConfigError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except GeminiQuotaError as e:
        raise HTTPException(status_code=429, detail=str(e))
    except GeminiServiceError as e:
        raise HTTPException(status_code=502, detail=str(e))


@app.post("/api/compile-pdf")
def compile_pdf(doc: DocumentModel):
    try:
        generator = PDFGenerator(doc)
        pdf_bytes = generator.build_pdf()
        filename = f"{doc.title.replace(' ', '_').lower()[:30] or 'document'}.pdf"

        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"',
                "Access-Control-Expose-Headers": "Content-Disposition"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF compilation failed: {str(e)}")


@app.post("/api/preview-pdf")
def preview_pdf(doc: DocumentModel):
    try:
        generator = PDFGenerator(doc)
        pdf_bytes = generator.build_pdf()
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": 'inline; filename="preview.pdf"'
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF preview generation failed: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
