"""
Audio Speech-to-Text (Transcription) & Text-to-Speech Service.

Uses OpenAI Whisper / TTS or Gemini Audio when credentials are configured,
and clearly reports unavailability when unconfigured.
"""

import base64
import os
import uuid
from typing import Dict, Any
import httpx

from app.config import settings
from app.runtime.credentials import get_effective_credentials


async def transcribe_audio_file(file_path: str, mime_type: str = "audio/mpeg") -> Dict[str, Any]:
    if not os.path.exists(file_path):
        return {"success": False, "error": "Audio file not found."}

    creds = get_effective_credentials()

    if creds.openai_api_key.strip():
        try:
            async with httpx.AsyncClient(timeout=45.0) as client:
                with open(file_path, "rb") as f:
                    files = {"file": (os.path.basename(file_path), f, mime_type)}
                    data = {"model": settings.OPENAI_STT_MODEL}
                    res = await client.post(
                        f"{settings.OPENAI_BASE_URL.rstrip('/')}/audio/transcriptions",
                        headers={"Authorization": f"Bearer {creds.openai_api_key}"},
                        files=files,
                        data=data,
                    )
                if res.status_code == 200:
                    return {
                        "success": True,
                        "provider": "openai",
                        "model": settings.OPENAI_STT_MODEL,
                        "transcript": res.json().get("text", ""),
                    }
                return {"success": False, "provider": "openai", "error": f"HTTP {res.status_code}: {res.text[:200]}"}
        except Exception as exc:
            return {"success": False, "provider": "openai", "error": f"Transcription error: {exc}"}

    if creds.gemini_api_key.strip():
        try:
            with open(file_path, "rb") as f:
                b64 = base64.b64encode(f.read()).decode("ascii")
            url = f"{settings.GEMINI_BASE_URL.rstrip('/')}/models/{settings.GEMINI_MODEL}:generateContent?key={creds.gemini_api_key}"
            async with httpx.AsyncClient(timeout=45.0) as client:
                res = await client.post(
                    url,
                    json={
                        "contents": [
                            {
                                "role": "user",
                                "parts": [
                                    {"text": "Provide a verbatim transcript of this audio recording."},
                                    {"inlineData": {"mimeType": mime_type, "data": b64}},
                                ],
                            }
                        ]
                    },
                )
                if res.status_code == 200:
                    cands = res.json().get("candidates") or []
                    text = ((cands[0].get("content") or {}).get("parts") or [{}])[0].get("text", "") if cands else ""
                    return {"success": True, "provider": "google", "model": settings.GEMINI_MODEL, "transcript": text}
                return {"success": False, "provider": "google", "error": f"HTTP {res.status_code}: {res.text[:200]}"}
        except Exception as exc:
            return {"success": False, "provider": "google", "error": f"Gemini audio transcription error: {exc}"}

    return {
        "success": False,
        "provider": "unconfigured",
        "error": "Audio transcription requires OPENAI_API_KEY (Whisper) or GEMINI_API_KEY.",
    }


async def text_to_speech(text: str, voice: str = "alloy") -> Dict[str, Any]:
    if not text.strip():
        return {"success": False, "error": "Text is required for speech synthesis."}
    creds = get_effective_credentials()
    if not creds.openai_api_key.strip():
        return {
            "success": False,
            "provider": "unconfigured",
            "error": "Server-side Text-to-Speech requires OPENAI_API_KEY (browser Web Speech playback remains available client-side).",
        }
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            res = await client.post(
                f"{settings.OPENAI_BASE_URL.rstrip('/')}/audio/speech",
                headers={
                    "Authorization": f"Bearer {creds.openai_api_key}",
                    "Content-Type": "application/json",
                },
                json={"model": settings.OPENAI_TTS_MODEL, "voice": voice, "input": text[:4096]},
            )
            if res.status_code == 200:
                fname = f"tts_{uuid.uuid4().hex[:10]}.mp3"
                fpath = os.path.join(settings.SANDBOX_DIR, fname)
                with open(fpath, "wb") as f:
                    f.write(res.content)
                return {
                    "success": True,
                    "provider": "openai",
                    "audio_url": f"/api/v1/files/sandbox/{fname}",
                    "file_name": fname,
                }
            return {"success": False, "provider": "openai", "error": f"HTTP {res.status_code}: {res.text[:200]}"}
    except Exception as exc:
        return {"success": False, "provider": "openai", "error": f"TTS error: {exc}"}
