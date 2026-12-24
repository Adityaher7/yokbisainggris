import logging

import httpx

from yokbisainggris_api.core.config import settings

logger = logging.getLogger(__name__)


def _fallback_reply(user_text: str, cefr_level: str) -> str:
    cleaned = user_text.strip()
    return (
        f"[Tutor {cefr_level}] Good effort! You wrote: \"{cleaned}\". "
        "Try expanding your sentence with a reason (e.g. using 'because' or 'so that') "
        "to practice fluency."
    )


def generate_tutor_reply(user_text: str, cefr_level: str) -> tuple[str, str]:
    """Return (reply_text, provider_used) with safe deterministic fallback."""
    cleaned = user_text.strip()
    api_key = settings.ai_tutor_api_key.get_secret_value().strip() if settings.ai_tutor_api_key else ""

    if settings.ai_tutor_provider != "openai_compatible" or not api_key:
        return _fallback_reply(cleaned, cefr_level), "stub"

    base_url = settings.ai_tutor_base_url.rstrip("/")
    url = f"{base_url}/chat/completions"
    system_prompt = (
        f"You are a concise, encouraging English tutor calibrated to CEFR {cefr_level}. "
        "Briefly correct grammar if needed, give one natural phrasing tip, and ask one short follow-up."
    )

    payload = {
        "model": settings.ai_tutor_model,
        "temperature": 0.4,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": cleaned},
        ],
    }

    try:
        with httpx.Client(timeout=settings.ai_tutor_timeout_seconds) as client:
            response = client.post(
                url,
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
            response.raise_for_status()
            data = response.json()
            choices = data.get("choices") or []
            message = choices[0].get("message") if choices else None
            content = (message or {}).get("content")
            if isinstance(content, str) and content.strip():
                return content.strip(), "openai_compatible"
    except Exception:
        logger.warning("AI tutor LLM call failed; falling back to stub reply", exc_info=True)

    return _fallback_reply(cleaned, cefr_level), "stub_fallback"
