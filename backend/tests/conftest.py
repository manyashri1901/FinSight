"""
Test setup.

The tests need a real PostgreSQL database (the app uses Postgres-only SQL).
THE DATABASE IS WIPED, so its name must end in "_test":

    TEST_DATABASE_URL=postgresql://user:pass@localhost:5432/finsight_test pytest
"""

import os
from pathlib import Path

import pytest
from sqlalchemy.engine import make_url

TEST_DATABASE_URL = os.environ.get("TEST_DATABASE_URL", "")

if not TEST_DATABASE_URL:
    pytest.exit("Set TEST_DATABASE_URL to a disposable PostgreSQL database.", 2)

if not (make_url(TEST_DATABASE_URL).database or "").endswith("_test"):
    pytest.exit("Refusing to run: the test database name must end in '_test'.", 2)

# These must be set before the app is imported. Environment variables take
# priority over backend/.env, so real settings are never used by tests.
os.environ.update(
    DATABASE_URL=TEST_DATABASE_URL,
    ENVIRONMENT="development",
    JWT_SECRET_KEY="test-only-secret-key-0123456789-abcdefghij",
    JWT_ALGORITHM="HS256",
    ACCESS_TOKEN_EXPIRE_MINUTES="30",
    TURNSTILE_SECRET_KEY="1x0000000000000000000000000000000AA",
    RESEND_API_KEY="",
    ALLOWED_ORIGINS="http://localhost:3000",
    TRUSTED_PROXY_HOPS="0",
)
os.environ.pop("RENDER", None)

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.database import engine  # noqa: E402
from app.main import app  # noqa: E402
from app.routes import auth_route  # noqa: E402
from app.services import password_reset_service  # noqa: E402
from app.utils import rate_limit  # noqa: E402

BACKEND_DIR = Path(__file__).resolve().parent.parent


@pytest.fixture(scope="session", autouse=True)
def database_schema():
    with engine.begin() as conn:
        conn.execute(text("DROP SCHEMA public CASCADE"))
        conn.execute(text("CREATE SCHEMA public"))

    previous = os.getcwd()
    os.chdir(BACKEND_DIR)
    try:
        config = Config(str(BACKEND_DIR / "alembic.ini"))
        config.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
        command.upgrade(config, "head")
    finally:
        os.chdir(previous)
    yield
    engine.dispose()


@pytest.fixture(autouse=True)
def clean_state():
    with engine.begin() as conn:
        conn.execute(
            text(
                "TRUNCATE users, transactions, password_reset_codes "
                "RESTART IDENTITY CASCADE"
            )
        )
    rate_limit.reset_all()
    yield


@pytest.fixture(autouse=True)
def captcha(monkeypatch):
    """No calls to Cloudflare: any non-empty token passes except 'bad'."""
    monkeypatch.setattr(
        auth_route,
        "verify_turnstile_token",
        lambda token: bool(token) and token != "bad",
    )


@pytest.fixture(autouse=True)
def sent_codes(monkeypatch):
    """No real email: reset codes are captured here."""
    codes: list[str] = []

    def fake_send(email, code):
        codes.append(code)
        return True

    monkeypatch.setattr(password_reset_service, "send_reset_code_email", fake_send)
    return codes


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def make_user(client):
    def _make(email="alice@example.com", password="password123", username="alice"):
        response = client.post(
            "/auth/signup",
            json={
                "username": username,
                "email": email,
                "password": password,
                "turnstile_token": "ok",
            },
        )
        assert response.status_code == 201, response.text
        token = response.json()["access_token"]
        return {"Authorization": f"Bearer {token}"}

    return _make
