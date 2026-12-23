import time
import os
import json
import logging
import httpx
from typing import Dict, Any
from backend.app.services.llm.base import BaseLLMProvider
from backend.app.core.config import settings

logger = logging.getLogger(__name__)

class GeminiProvider(BaseLLMProvider):
    """Google Gemini API Provider using HTTPX client."""

    def __init__(self, api_key: str = "", model: str = "gemini-flash-lite-latest"):
        self.api_key = api_key or settings.GEMINI_API_KEY
        self.model = os.getenv("GEMINI_MODEL") or model
        self.used_model = None
        self.base_url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent"

    def _request(self, prompt: str, system_prompt: str, chat: bool) -> str:
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY is not configured.")


        payload = {
            "generationConfig": {
                "responseMimeType": "application/json",
                "responseSchema": {
                    "type": "OBJECT",
                    "properties": {
                        "response_text": {"type": "STRING"},
                        "visual_steps": {
                            "type": "ARRAY",
                            "items": {
                                "type": "OBJECT",
                                "properties": {
                                    "step": {"type": "STRING"},
                                    "visual": {"type": "STRING"},
                                    "caption": {"type": "STRING"}
                                },
                                "required": ["step", "visual", "caption"]
                            }
                        },
                        "assessment": {
                            "type": "OBJECT",
                            "properties": {
                                "question": {"type": "STRING"},
                                "options": {"type": "ARRAY", "items": {"type": "STRING"}},
                                "correct_answer": {"type": "STRING"}
                            },
                            "required": ["question", "options", "correct_answer"]
                        }
                    },
                    "required": ["response_text", "visual_steps", "assessment"]
                }
            },
            "contents": [{"parts": [{"text": prompt}]}]
        }
        if system_prompt:
            payload["systemInstruction"] = {"parts": [{"text": system_prompt}]}

        if not chat:
            # Lesson and open-domain prompts each define their own shape.
            payload["generationConfig"].pop("responseSchema")
        with httpx.Client(timeout=18.0) as client:
            models = [self.model, *os.getenv("GEMINI_FALLBACK_MODELS", "gemini-flash-latest").split(",")]
            for model in dict.fromkeys(m.strip() for m in models if m.strip()):
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
                for attempt in range(2):
                    try:
                        resp = client.post(url, headers={"x-goog-api-key":self.api_key}, json=payload)
                    except httpx.TransportError:
                        break
                    if resp.status_code == 503 and attempt == 0:
                        time.sleep(0.6)
                        continue
                    if resp.status_code in (404, 503):
                        break
                    resp.raise_for_status()
                    data = resp.json()
                    self.used_model = data.get("modelVersion", model)
                    return data["candidates"][0]["content"]["parts"][0]["text"]
        raise RuntimeError("Model unavailable")

    def generate(self, prompt: str, system_prompt: str = "") -> str:
        return self._request(prompt, system_prompt, chat=True)

    def generate_structured(self, prompt: str, system_prompt: str = "") -> Dict[str, Any]:
        enhanced_prompt = (
            f"{prompt}\n\n"
            "CRITICAL: Respond ONLY with a valid JSON object matching the requested schema. "
            "Do not include markdown code fence formatting (```json) or outside prose."
        )
        raw_text = self._request(enhanced_prompt, system_prompt, chat=False)
        cleaned = raw_text.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        if cleaned.startswith("```"):
            cleaned = cleaned[3:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        return json.loads(cleaned.strip())
