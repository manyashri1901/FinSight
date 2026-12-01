from datetime import datetime, timedelta, timezone

import jwt
import pytest
from pydantic import ValidationError
from sqlalchemy import text

from app.config import Settings, settings
from app.database import engine
from app.utils import rate_limit

TXN = {
    "title": "Rent",
    "amount": 100,
    "category": "Housing",
    "type": "expense",
    "transaction_date": "2026-09-10",
}


def login(client, email="alice@example.com", password="password123", **kwargs):
    return client.post(
        "/auth/login",
        json={"email": email, "password": password, "turnstile_token": "ok"},
        **kwargs,
    )


# ---------------------------------------------------------------- isolation

def test_users_cannot_touch_each_others_transactions(client, make_user):
    alice = make_user()
    bob = make_user(email="bob@example.com", username="bobby")
    txn_id = client.post("/transactions", json=TXN, headers=alice).json()["id"]

    assert client.get(f"/transactions/{txn_id}", headers=bob).status_code == 404
    assert client.put(
        f"/transactions/{txn_id}", json={"title": "x1"}, headers=bob
    ).status_code == 404
    assert client.delete(f"/transactions/{txn_id}", headers=bob).status_code == 404
    assert client.get("/transactions", headers=bob).json() == []
    assert client.get("/analytics/monthly-summary", headers=bob).json() == []
    assert client.get("/analytics/category-breakdown", headers=bob).json() == []


@pytest.mark.parametrize(
    "path",
    [
        "/auth/me",
        "/transactions",
        "/analytics/monthly-summary",
        "/analytics/category-breakdown",
    ],
)
def test_private_routes_require_a_token(client, path):
    assert client.get(path).status_code == 401


# ------------------------------------------------------------------- tokens

def forge(claims, key=None):
    claims = {"exp": datetime.now(timezone.utc) + timedelta(minutes=5), **claims}
    return {
        "Authorization": "Bearer "
        + jwt.encode(claims, key or settings.JWT_SECRET_KEY, algorithm="HS256")
    }


def test_bad_tokens_are_rejected(client, make_user):
    make_user()
    bad = [
        {"Authorization": "Bearer nonsense"},
        forge({"sub": "1", "ver": 0}, key="some-other-secret-key-of-good-length!!"),
        forge({"sub": "abc", "ver": 0}),
        forge({"sub": "1"}),  # issued before token versions existed
        forge({"sub": "1", "ver": 99}),
        forge(
            {"sub": "1", "ver": 0, "exp": datetime.now(timezone.utc) - timedelta(1)}
        ),
    ]
    for headers in bad:
        assert client.get("/auth/me", headers=headers).status_code == 401
    assert client.get("/auth/me", headers=forge({"sub": "1", "ver": 0})).status_code == 200


def test_inactive_user_is_locked_out_immediately(client, make_user):
    alice = make_user()
    with engine.begin() as conn:
        conn.execute(text("UPDATE users SET is_active = false"))

    assert client.get("/auth/me", headers=alice).status_code == 401
    assert client.get("/transactions", headers=alice).status_code == 401


def test_swagger_token_endpoint_is_gone(client, make_user):
    make_user()
    response = client.post(
        "/auth/token",
        data={"username": "alice@example.com", "password": "password123"},
    )
    assert response.status_code == 404


def test_login_requires_captcha(client, make_user):
    make_user()
    response = client.post(
        "/auth/login",
        json={"email": "alice@example.com", "password": "password123"},
    )
    assert response.status_code == 400


# ----------------------------------------------------------- password reset

def request_code(client, sent_codes, email="alice@example.com"):
    client.post("/auth/forgot-password", json={"email": email})
    return sent_codes[-1]


def reset(client, code, password="newpassword1"):
    return client.post(
        "/auth/reset-password",
        json={"email": "alice@example.com", "code": code, "new_password": password},
    )


def test_a_newer_code_cancels_the_older_one(client, make_user, sent_codes):
    make_user()
    older = request_code(client, sent_codes)
    newer = request_code(client, sent_codes)

    if older != newer:
        assert reset(client, older).status_code == 400
    assert reset(client, newer).status_code == 200


def test_a_code_works_only_once(client, make_user, sent_codes):
    make_user()
    code = request_code(client, sent_codes)

    assert reset(client, code).status_code == 200
    assert reset(client, code, "another-password").status_code == 400


def test_reset_signs_out_existing_sessions(client, make_user, sent_codes):
    old_session = make_user()
    code = request_code(client, sent_codes)
    assert reset(client, code).status_code == 200

    assert client.get("/auth/me", headers=old_session).status_code == 401
    assert login(client).status_code == 401
    fresh = login(client, password="newpassword1")
    assert fresh.status_code == 200
    headers = {"Authorization": f"Bearer {fresh.json()['access_token']}"}
    assert client.get("/auth/me", headers=headers).status_code == 200


def test_reset_code_guessing_is_limited(client, make_user):
    make_user()
    statuses = [reset(client, "000000").status_code for _ in range(7)]
    assert statuses[:5] == [400] * 5
    assert statuses[5:] == [429] * 2


# -------------------------------------------------------------- rate limits

def test_login_blocks_after_five_wrong_passwords(client, make_user):
    make_user()
    statuses = [login(client, password="wrong").status_code for _ in range(5)]
    assert statuses == [401] * 5

    blocked = login(client, password="password123")
    assert blocked.status_code == 429
    assert "retry-after" in blocked.headers


def test_successful_logins_do_not_use_up_the_limit(client, make_user):
    make_user()
    assert all(login(client).status_code == 200 for _ in range(40))


def test_login_is_limited_per_ip_across_accounts(client):
    statuses = [
        login(client, email=f"user{i}@example.com").status_code for i in range(31)
    ]
    assert statuses[:30] == [401] * 30
    assert statuses[30] == 429


def test_forged_forwarded_header_does_not_bypass_limit(client, make_user):
    make_user()
    for i in range(5):
        login(client, password="wrong", headers={"X-Forwarded-For": f"10.0.0.{i}"})
    response = login(client, password="wrong", headers={"X-Forwarded-For": "10.9.9.9"})
    assert response.status_code == 429


def test_trusted_proxy_hop_uses_the_entry_the_proxy_added(monkeypatch):
    class FakeRequest:
        headers = {"x-forwarded-for": "6.6.6.6, 203.0.113.7"}
        client = type("C", (), {"host": "10.0.0.1"})()

    monkeypatch.setattr(settings, "TRUSTED_PROXY_HOPS", 1)
    assert rate_limit.client_ip(FakeRequest()) == "203.0.113.7"
    monkeypatch.setattr(settings, "TRUSTED_PROXY_HOPS", 0)
    assert rate_limit.client_ip(FakeRequest()) == "10.0.0.1"


def test_signup_is_limited_per_ip(client):
    def attempt(i):
        return client.post(
            "/auth/signup",
            json={
                "username": "someone",
                "email": f"s{i}@example.com",
                "password": "password123",
                "turnstile_token": "bad",
            },
        ).status_code

    statuses = [attempt(i) for i in range(11)]
    assert statuses == [400] * 10 + [429]


# ----------------------------------------------------------- configuration

GOOD = {
    "DATABASE_URL": "postgresql://u:p@localhost/db",
    "JWT_SECRET_KEY": "a-sufficiently-long-random-secret-value-123",
    "TURNSTILE_SECRET_KEY": "0x4AAAA-real-looking-key",
}


@pytest.mark.parametrize(
    "override",
    [
        {"JWT_SECRET_KEY": "short"},
        {"JWT_SECRET_KEY": "change_me_to_a_secure_random_32_character_secret_key_here"},
        {"JWT_ALGORITHM": "none"},
        {"ALLOWED_ORIGINS": "*"},
        {"ALLOWED_ORIGINS": "https://*.vercel.app"},
        {"ALLOWED_ORIGINS": ""},
        {
            "ENVIRONMENT": "production",
            "TURNSTILE_SECRET_KEY": "1x0000000000000000000000000000000AA",
        },
    ],
)
def test_unsafe_settings_stop_the_app(override):
    with pytest.raises(ValidationError):
        Settings(_env_file=None, **{**GOOD, **override})


@pytest.mark.parametrize("name", ["JWT_SECRET_KEY", "TURNSTILE_SECRET_KEY", "DATABASE_URL"])
def test_secrets_have_no_fallback(monkeypatch, name):
    monkeypatch.delenv(name, raising=False)
    values = {k: v for k, v in GOOD.items() if k != name}
    with pytest.raises(ValidationError):
        Settings(_env_file=None, **values)


def test_cors_allows_only_listed_origins(client):
    def preflight(origin):
        return client.options(
            "/transactions",
            headers={"Origin": origin, "Access-Control-Request-Method": "GET"},
        ).headers.get("access-control-allow-origin")

    assert preflight("http://localhost:3000") == "http://localhost:3000"
    assert preflight("https://evil.example.com") is None
