"""
Authentication routes: signup, login, current-user profile, password reset.
"""

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user_model import User
from app.schemas.user_schema import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse,
)
from app.schemas.password_reset_schema import (
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    ResetPasswordRequest,
    ResetPasswordResponse,
)
from app.services.auth_service import (
    register_user,
    authenticate_user,
    create_user_token,
)
from app.services.password_reset_service import (
    request_password_reset,
    reset_password as reset_password_service,
)
from app.services.demo_service import DEMO_EMAIL, ensure_demo_user
from app.utils.dependencies import get_current_user
from app.utils.turnstile import verify_turnstile_token
from app.utils import rate_limit
from app.utils.rate_limit import Limit


router = APIRouter(prefix="/auth", tags=["Authentication"])

ONE_HOUR = 60 * 60


# ============================================================
# Signup
# ============================================================

@router.post(
    "/signup",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
def signup(user_in: UserCreate, request: Request, db: Session = Depends(get_db)):
    ip = rate_limit.client_ip(request)
    if not rate_limit.acquire(Limit(f"signup:ip:{ip}", 10, ONE_HOUR)):
        raise rate_limit.too_many_requests()

    if not verify_turnstile_token(user_in.turnstile_token):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Captcha verification failed. Please try again.",
        )

    if user_in.email.lower() == DEMO_EMAIL:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    try:
        user = register_user(db, user_in)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    token = create_user_token(user)
    return TokenResponse(access_token=token, user=user)


# ============================================================
# Login
# ============================================================

@router.post("/login", response_model=TokenResponse)
def login(
    credentials: UserLogin,
    request: Request,
    db: Session = Depends(get_db),
):
    ip = rate_limit.client_ip(request)
    email = credentials.email.lower()

    # Only failures count: a successful login gives its attempt back.
    # The tightest limit is per (IP, account), so one person guessing can't
    # easily lock the real owner out from somewhere else.
    pair = Limit(f"login:pair:{ip}:{email}", 5)
    by_account = Limit(f"login:email:{email}", 20)
    by_ip = Limit(f"login:ip:{ip}", 30)

    if not rate_limit.acquire(pair, by_account, by_ip):
        raise rate_limit.too_many_requests()

    if not verify_turnstile_token(credentials.turnstile_token):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Captcha verification failed. Please try again.",
        )

    try:
        user = authenticate_user(db, credentials)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
        )

    rate_limit.clear(pair.key)
    rate_limit.refund(by_account, by_ip)

    token = create_user_token(user)
    return TokenResponse(access_token=token, user=user)


# ============================================================
# Demo — signs in to the shared read-only sample account.
# No password or captcha: there is nothing private to protect.
# ============================================================

@router.post("/demo", response_model=TokenResponse)
def demo_login(request: Request, db: Session = Depends(get_db)):
    ip = rate_limit.client_ip(request)
    if not rate_limit.acquire(Limit(f"demo:ip:{ip}", 30)):
        raise rate_limit.too_many_requests()

    user = ensure_demo_user(db)
    token = create_user_token(user)
    return TokenResponse(access_token=token, user=user)


# ============================================================
# Current User Profile
# ============================================================

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


# ============================================================
# Forgot Password — always returns a generic message, so this
# endpoint can't be used to enumerate registered emails.
# ============================================================

FORGOT_PASSWORD_MESSAGE = "If that email exists, we've sent a reset code."


@router.post("/forgot-password", response_model=ForgotPasswordResponse)
def forgot_password(
    payload: ForgotPasswordRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    ip = rate_limit.client_ip(request)

    allowed = rate_limit.acquire(
        Limit(f"forgot-password:email:{payload.email.lower()}", 3),
        Limit(f"forgot-password:ip:{ip}", 10),
    )

    if allowed:
        request_password_reset(db, payload.email)

    # Same response whether the email exists, was rate-limited, or not.
    return ForgotPasswordResponse(message=FORGOT_PASSWORD_MESSAGE)


# ============================================================
# Reset Password
# ============================================================

@router.post("/reset-password", response_model=ResetPasswordResponse)
def reset_password_route(
    payload: ResetPasswordRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    ip = rate_limit.client_ip(request)
    email = payload.email.lower()

    if not rate_limit.acquire(
        Limit(f"reset-password:pair:{ip}:{email}", 5),
        # Caps code guessing across many IPs (6-digit code, 10 minute life)
        Limit(f"reset-password:email:{email}", 20),
        Limit(f"reset-password:ip:{ip}", 20),
    ):
        raise rate_limit.too_many_requests()

    try:
        reset_password_service(db, payload.email, payload.code, payload.new_password)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    return ResetPasswordResponse(message="Password updated successfully. You can now log in.")
