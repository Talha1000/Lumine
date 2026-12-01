"""
Modular Image Generation Service.

Connects to OpenAI (gpt-image-1 / dall-e-3) or Google Imagen / Gemini image generation
when credentials are configured. Explicitly returns unconfigured error rather than
returning fake placeholder stock images.
"""

import base64
import logging
import os
import uuid
from typing import Dict, Any, Optional
import httpx

from app.config import settings
from app.runtime.credentials import get_effective_credentials

logger = logging.getLogger("lumine.image_gen")


async def generate_image(
    prompt: str,
    size: str = "1024x1024",
    provider_preference: str = "auto",
) -> Dict[str, Any]:
    cleaned = prompt.strip()
    if not cleaned:
        return {"success": False, "error": "Image prompt cannot be empty."}

    creds = get_effective_credentials()
    use_openai = bool(creds.openai_api_key.strip()) and provider_preference in {"auto", "openai"}
    use_gemini = bool(creds.gemini_api_key.strip()) and provider_preference in {"auto", "google"}

    if use_openai:
        try:
            async with httpx.AsyncClient(timeout=45.0) as client:
                res = await client.post(
                    f"{settings.OPENAI_BASE_URL.rstrip('/')}/images/generations",
                    headers={
                        "Authorization": f"Bearer {creds.openai_api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": settings.OPENAI_IMAGE_MODEL,
                        "prompt": cleaned,
                        "size": size,
                        "n": 1,
                    },
                )
                if res.status_code == 200:
                    data = res.json()
                    item = (data.get("data") or [{}])[0]
                    b64 = item.get("b64_json")
                    url = item.get("url")
                    if b64:
                        fname = f"img_{uuid.uuid4().hex[:10]}.png"
                        fpath = os.path.join(settings.SANDBOX_DIR, fname)
                        with open(fpath, "wb") as f:
                            f.write(base64.b64decode(b64))
                        return {
                            "success": True,
                            "provider": "openai",
                            "model": settings.OPENAI_IMAGE_MODEL,
                            "image_url": f"/api/v1/files/sandbox/{fname}",
                            "file_name": fname,
                        }
                    if url:
                        return {
                            "success": True,
                            "provider": "openai",
                            "model": settings.OPENAI_IMAGE_MODEL,
                            "image_url": url,
                        }
                return {
                    "success": False,
                    "provider": "openai",
                    "error": f"OpenAI image API returned HTTP {res.status_code}: {res.text[:250]}",
                }
        except Exception as err:
            return {"success": False, "provider": "openai", "error": f"Image generation failed: {err}"}

    if use_gemini:
        try:
            endpoint = f"{settings.GEMINI_BASE_URL.rstrip('/')}/models/{settings.GEMINI_IMAGE_MODEL}:predict?key={creds.gemini_api_key}"
            async with httpx.AsyncClient(timeout=45.0) as client:
                res = await client.post(
                    endpoint,
                    json={
                        "instances": [{"prompt": cleaned}],
                        "parameters": {"sampleCount": 1},
                    },
                )
                if res.status_code == 200:
                    preds = res.json().get("predictions") or []
                    b64 = preds[0].get("bytesBase64Encoded") if preds else None
                    if b64:
                        fname = f"img_{uuid.uuid4().hex[:10]}.png"
                        fpath = os.path.join(settings.SANDBOX_DIR, fname)
                        with open(fpath, "wb") as f:
                            f.write(base64.b64decode(b64))
                        return {
                            "success": True,
                            "provider": "google",
                            "model": settings.GEMINI_IMAGE_MODEL,
                            "image_url": f"/api/v1/files/sandbox/{fname}",
                            "file_name": fname,
                        }
                return {
                    "success": False,
                    "provider": "google",
                    "error": f"Gemini Imagen API returned HTTP {res.status_code}: {res.text[:250]}",
                }
        except Exception as err:
            return {"success": False, "provider": "google", "error": f"Image generation failed: {err}"}

    return {
        "success": False,
        "provider": "unconfigured",
        "error": "No image generation credentials configured. Set OPENAI_API_KEY or GEMINI_API_KEY to enable real image synthesis.",
    }
