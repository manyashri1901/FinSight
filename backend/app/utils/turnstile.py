"""
Cloudflare Turnstile server-side verification.
"""

import json
import urllib.error
import urllib.parse
import urllib.request

from app.config import settings

VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"


def verify_turnstile_token(token: str) -> bool:
    if not token:
        return False

    data = urllib.parse.urlencode(
        {
            "secret": settings.TURNSTILE_SECRET_KEY,
            "response": token,
        }
    ).encode("utf-8")

    request = urllib.request.Request(VERIFY_URL, data=data, method="POST")

    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            result = json.loads(response.read().decode("utf-8"))
    except (urllib.error.URLError, json.JSONDecodeError):
        return False

    return bool(result.get("success", False))
