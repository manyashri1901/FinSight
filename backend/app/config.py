"""
Application Configuration

Central configuration management.

Secrets have no fallback values: the app refuses to start without them.
"""

import os
from typing import List

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


# Cloudflare's published dummy secrets (always pass / always fail / token spent)
TURNSTILE_TEST_SECRET_PREFIXES = ("1x0000", "2x0000", "3x0000")

MIN_JWT_SECRET_LENGTH = 32


class Settings(BaseSettings):

    # Application
    APP_NAME: str = "FinSight"
    APP_VERSION: str = "1.0.0"

    # "production" turns on extra safety checks. Render is detected automatically.
    ENVIRONMENT: str = "development"

    # Database
    DATABASE_URL: str

    @field_validator("DATABASE_URL", mode="after")
    @classmethod
    def assemble_db_connection(cls, v: str) -> str:
        if v.startswith("postgres://"):
            return v.replace("postgres://", "postgresql://", 1)
        return v

    # JWT Authentication
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    @field_validator("JWT_SECRET_KEY", mode="after")
    @classmethod
    def reject_weak_jwt_secret(cls, v: str) -> str:
        if len(v) < MIN_JWT_SECRET_LENGTH or "change_me" in v.lower():
            raise ValueError(
                "JWT_SECRET_KEY must be a random value of at least "
                f"{MIN_JWT_SECRET_LENGTH} characters. Generate one with: "
                'python -c "import secrets; print(secrets.token_hex(32))"'
            )
        return v

    @field_validator("JWT_ALGORITHM", mode="after")
    @classmethod
    def require_hmac_algorithm(cls, v: str) -> str:
        if v not in ("HS256", "HS384", "HS512"):
            raise ValueError("JWT_ALGORITHM must be HS256, HS384 or HS512")
        return v

    # Cloudflare Turnstile
    TURNSTILE_SECRET_KEY: str

    # Resend (transactional email)
    RESEND_API_KEY: str = ""
    # Resend's shared test sender only delivers to your own Resend account.
    # To email real users, verify a domain and set an address on it.
    EMAIL_FROM: str = "onboarding@resend.dev"

    # CORS allowed origins, comma-separated. "*" is not accepted.
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    @field_validator("ALLOWED_ORIGINS", mode="after")
    @classmethod
    def reject_wildcard_origin(cls, v: str) -> str:
        origins = [o.strip() for o in v.split(",") if o.strip()]
        if not origins or any("*" in o for o in origins):
            raise ValueError(
                "ALLOWED_ORIGINS must list exact origins, for example "
                "https://your-app.vercel.app (wildcards are not accepted)"
            )
        return v

    @property
    def cors_origins(self) -> List[str]:
        # Browsers send origins without a trailing slash
        return [
            o.strip().rstrip("/")
            for o in self.ALLOWED_ORIGINS.split(",")
            if o.strip()
        ]

    # Number of reverse proxies in front of the app that append to
    # X-Forwarded-For. 0 means "use the socket address".
    TRUSTED_PROXY_HOPS: int = 0

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT.lower() == "production" or bool(os.getenv("RENDER"))

    @model_validator(mode="after")
    def reject_test_captcha_key_in_production(self):
        if self.is_production and self.TURNSTILE_SECRET_KEY.startswith(
            TURNSTILE_TEST_SECRET_PREFIXES
        ):
            raise ValueError(
                "TURNSTILE_SECRET_KEY is a Cloudflare test key, which does not "
                "protect anything. Set a real secret key in production."
            )
        return self

    # Environment
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
