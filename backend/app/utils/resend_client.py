"""
Resend transactional email client (password reset codes).
"""

import json
import urllib.error
import urllib.request

from app.config import settings

RESEND_URL = "https://api.resend.com/emails"


def send_reset_code_email(to_email: str, code: str) -> bool:
    if not settings.RESEND_API_KEY:
        print("[RESEND ERROR] RESEND_API_KEY is not set", flush=True)
        return False

    payload = {
        "from": settings.EMAIL_FROM,
        "to": [to_email],
        "subject": "Your FinSight reset code",
        "html": (
            "<p>Your FinSight password reset code is:</p>"
            f"<h2 style=\"letter-spacing:4px\">{code}</h2>"
            "<p>This code expires in 10 minutes. If you didn't request this, "
            "you can safely ignore this email.</p>"
        ),
    }

    data = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        RESEND_URL,
        data=data,
        method="POST",
        headers={
            "Authorization": f"Bearer {settings.RESEND_API_KEY}",
            "Content-Type": "application/json",
        },
    )

    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            return 200 <= response.status < 300
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        print(f"[RESEND ERROR] Resend API rejected the request: HTTP {e.code} - {body}", flush=True)
        return False
    except urllib.error.URLError as e:
        print(f"[RESEND ERROR] Could not reach Resend API: {e.reason}", flush=True)
        return False
