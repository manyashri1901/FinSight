import io
import json

import pytest
from pydantic import ValidationError

from app.config import Settings, settings
from app.utils import resend_client

GOOD = {
    "DATABASE_URL": "postgresql://u:p@localhost/db",
    "JWT_SECRET_KEY": "a-sufficiently-long-random-secret-value-123",
    "TURNSTILE_SECRET_KEY": "0x4AAAA-real-looking-key",
}


def test_render_counts_as_production(monkeypatch):
    monkeypatch.setenv("RENDER", "true")
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            **{**GOOD, "TURNSTILE_SECRET_KEY": "1x0000000000000000000000000000000AA"},
        )
    assert Settings(_env_file=None, **GOOD).is_production


def test_allowed_origins_are_split_and_trailing_slashes_removed():
    value = " https://app.vercel.app/ ,http://localhost:3000"
    parsed = Settings(_env_file=None, **GOOD, ALLOWED_ORIGINS=value)
    assert parsed.cors_origins == ["https://app.vercel.app", "http://localhost:3000"]


def test_render_database_urls_are_accepted():
    parsed = Settings(_env_file=None, **{**GOOD, "DATABASE_URL": "postgres://u:p@h/db"})
    assert parsed.DATABASE_URL == "postgresql://u:p@h/db"


def test_reset_email_uses_the_configured_sender(monkeypatch):
    sent = {}

    class FakeResponse(io.BytesIO):
        status = 200

    def fake_urlopen(request, timeout):
        sent.update(json.loads(request.data))
        return FakeResponse()

    monkeypatch.setattr(resend_client.urllib.request, "urlopen", fake_urlopen)
    monkeypatch.setattr(settings, "RESEND_API_KEY", "key")
    monkeypatch.setattr(settings, "EMAIL_FROM", "FinSight <no-reply@mail.example.com>")

    assert resend_client.send_reset_code_email("a@example.com", "123456")
    assert sent["from"] == "FinSight <no-reply@mail.example.com>"


def test_no_request_is_made_without_an_api_key(monkeypatch):
    def fail(*args, **kwargs):
        raise AssertionError("should not call Resend")

    monkeypatch.setattr(resend_client.urllib.request, "urlopen", fail)
    monkeypatch.setattr(settings, "RESEND_API_KEY", "")

    assert resend_client.send_reset_code_email("a@example.com", "123456") is False
