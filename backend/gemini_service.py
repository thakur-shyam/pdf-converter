"""
Gemini AI Integration Service for Intelligent Document Design & Automation.
Handles layout optimization, typography selection, color harmonies, and structured block generation.
"""

import os
import json
import logging
import requests
from typing import Dict, Any, Optional, Tuple, List
from dotenv import load_dotenv
from document_schema import (
    DocumentModel, PageSettings, ThemeSettings, TypographySettings,
    HeaderFooterSettings, DecorSettings, HeadingBlock, ParagraphBlock,
    BulletListBlock, KeyValueGridBlock, KeyValueItem, TableBlock,
    CalloutBlock, StatCardsBlock, StatCard, SignatureBlock, DividerBlock
)
import templates

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))
logger = logging.getLogger("gemini_service")
logger.setLevel(logging.INFO)


class GeminiConfigError(Exception):
    """Raised when the Gemini API key is missing or invalid."""


class GeminiQuotaError(Exception):
    """Raised when Gemini API rate limits or quotas are exceeded."""


class GeminiServiceError(Exception):
    """Raised when the Gemini API is unreachable or returns an invalid response."""


# Prioritized list of active Gemini models
MODEL_CANDIDATES = [
    "gemini-flash-lite-latest",
    "gemini-3.8-flash",
    "gemini-flash-latest",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
]

SYSTEM_PROMPT = """You are an elite Document Design & Layout AI specialized in executive publications, typography, and automated formatting.
Your goal is to transform unstructured text, drafts, or user instructions into a polished, publication-ready DocumentModel JSON.

Key Design Directives:
1. Typography & Hierarchy: Ensure distinct contrast between Title, Subtitle, H1, H2, and Body. Select an appropriate font family (Helvetica for modern/corporate/technical, Times-Roman for legal/academic/formal, Courier for technical/code).
2. Color Harmonies: Pick a primary color, secondary color, accent color, and subtle surface background tint tailored to the topic (e.g., Deep Navy & Cobalt for corporate, Dark Emerald for finance, Indigo for tech/software, Slate/Black for legal/contracts).
3. Spacing & Margins: Provide comfortable margins (36-48pt) and balanced line heights (1.4-1.5) to maintain readability without overflowing.
4. Rich Content Blocks: Use diverse blocks to structure information:
   - 'heading' (level 1-3, optional badge, subtitle)
   - 'paragraph' (text, optional is_lead for intro)
   - 'bullet_list' (items, style: bullet, check, numbered, dash)
   - 'table' (title, headers, rows, alignments, striped)
   - 'key_value_grid' (items with key and value, 2-3 columns)
   - 'callout' (type: info, warning, success, tip, quote)
   - 'stat_cards' (label, value, subtext, color)
   - 'signature_block' (signer_name, signer_title, organization, date)
   - 'divider' (style: solid, dashed, accent)

5. Always output STRICT VALID JSON matching the DocumentModel schema. Do NOT enclose in markdown backticks or commentary."""


class GeminiDocumentService:

    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY", "").strip()

    def _call_gemini_api(self, prompt: str, system_instruction: str = SYSTEM_PROMPT) -> str:
        """Calls Gemini API with automatic candidate model failover and clear error reporting."""
        if not self.api_key:
            logger.warning("GEMINI_API_KEY is not configured.")
            raise GeminiConfigError("Gemini API key is not configured on the backend.")

        quota_exceeded = False
        last_error = "Unable to reach Gemini API."

        for model in MODEL_CANDIDATES:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
            payload = {
                "contents": [
                    {
                        "role": "user",
                        "parts": [
                            {"text": f"{system_instruction}\n\nTask:\n{prompt}"}
                        ]
                    }
                ],
                "generationConfig": {
                    "responseMimeType": "application/json",
                    "temperature": 0.2,
                }
            }
            try:
                r = requests.post(url, params={"key": self.api_key}, json=payload, timeout=25)
                if r.status_code == 200:
                    data = r.json()
                    candidates = data.get("candidates", [])
                    if candidates and "content" in candidates[0]:
                        parts = candidates[0]["content"].get("parts", [])
                        if parts and parts[0].get("text"):
                            return parts[0]["text"]
                    last_error = f"Model {model} returned an empty response."
                elif r.status_code in (401, 403):
                    logger.warning(f"Gemini API authentication failed (HTTP {r.status_code}).")
                    raise GeminiConfigError("Invalid or unauthorized Gemini API key configured on the backend.")
                elif r.status_code == 400 and "API key" in r.text:
                    logger.warning("Gemini API rejected the configured key (HTTP 400).")
                    raise GeminiConfigError("Invalid Gemini API key configured on the backend.")
                elif r.status_code == 429:
                    quota_exceeded = True
                    last_error = "Gemini API quota exceeded."
                    logger.warning(f"Model {model} returned HTTP 429 (quota exceeded).")
                else:
                    last_error = f"Model {model} returned HTTP {r.status_code}."
                    logger.warning(f"Model {model} returned HTTP {r.status_code}")
            except GeminiConfigError:
                raise
            except requests.Timeout:
                last_error = "Gemini API request timed out."
                logger.warning(f"Request timeout with {model}")
            except requests.RequestException:
                last_error = "Network error communicating with Gemini API."
                logger.warning(f"Network error with {model}")

        if quota_exceeded:
            raise GeminiQuotaError("Gemini API quota exceeded. Please check your plan or try again later.")
        raise GeminiServiceError(f"AI service unavailable: {last_error}")

    @staticmethod
    def _clean_json_response(raw_json: str) -> str:
        cleaned = raw_json.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        elif cleaned.startswith("```"):
            cleaned = cleaned[3:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        return cleaned.strip()

    def generate_document_from_prompt(self, user_prompt: str, style_preference: Optional[str] = None) -> Tuple[DocumentModel, str]:
        """Generates a complete, structured document from natural language input."""
        prompt = f"""Generate a comprehensive, beautifully structured document based on the following input:

User Prompt: {user_prompt}
Style Preference: {style_preference or 'Professional Executive'}

Structure the output as a valid DocumentModel JSON object with:
- title, subtitle, doc_type, author, date, version
- page (size, orientation, margin_top, margin_bottom, margin_left, margin_right)
- theme (primary_color, secondary_color, accent_color, text_color, heading_color, background_color, surface_color, border_color)
- typography (font_family, heading_font, base_font_size, line_height, paragraph_spacing, heading_scale)
- header_footer (show_header, header_left, header_right, show_footer, footer_left, footer_center, footer_right)
- decor (has_top_accent_bar, top_bar_height, top_bar_color, has_page_border)
- blocks: array of block objects ('heading', 'paragraph', 'bullet_list', 'table', 'key_value_grid', 'callout', 'stat_cards', 'signature_block', 'divider')
"""
        raw_json = self._call_gemini_api(prompt)
        try:
            data = json.loads(self._clean_json_response(raw_json))
            doc = DocumentModel(**data)
            return doc, "Generated custom document using Google Gemini AI."
        except Exception as e:
            logger.error(f"Failed to parse Gemini response: {type(e).__name__}")
            raise GeminiServiceError("AI generated an invalid document structure. Please try again.")

    def refine_document(self, current_doc: DocumentModel, instruction: str) -> Tuple[DocumentModel, List[str]]:
        """Edits or restyles an existing document following user chat instructions."""
        current_dict = current_doc.model_dump()
        prompt = f"""Here is the current DocumentModel JSON:
{json.dumps(current_dict, indent=2)}

User Instruction for Modification:
"{instruction}"

Carefully modify the document according to the user's instructions while preserving unmentioned elements.
For example, if the user asks to change colors, adjust the theme; if they ask to add a table, insert a table block; if they ask to fix margins, update page margins; if they ask to make it more formal, adjust typography and colors.
Return ONLY the updated DocumentModel JSON."""

        raw_json = self._call_gemini_api(prompt)
        try:
            data = json.loads(self._clean_json_response(raw_json))
            updated_doc = DocumentModel(**data)
            return updated_doc, [f"Applied modification: {instruction}"]
        except Exception as e:
            logger.error(f"Failed to parse refined doc from Gemini: {type(e).__name__}")
            raise GeminiServiceError("AI failed to produce a valid document update. Please rephrase your instruction.")
