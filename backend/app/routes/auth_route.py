"""
Authentication routes: signup, login, and current-user profile.
"""

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordRequestForm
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
from app.utils.dependencies import get_current_user
from app.utils.turnstile import verify_turnstile_token
from app.utils.rate_limit import is_rate_limited


router = APIRouter(prefix="/auth", tags=["Authentication"])


# ============================================================
# Signup
# ============================================================

@router.post(
    "/signup",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
def signup(user_in: UserCreate, db: Session = Depends(get_db)):
    if not verify_turnstile_token(user_in.turnstile_token):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Captcha verification failed. Please try again.",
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
# Login (JSON — used by the frontend)
# ============================================================

@router.post("/login", response_model=TokenResponse)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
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

    token = create_user_token(user)
    return TokenResponse(access_token=token, user=user)


# ============================================================
# OAuth2-compatible token endpoint (for Swagger's Authorize button —
# not part of the public captcha-gated login flow)
# ============================================================

@router.post("/token", response_model=TokenResponse)
def login_for_swagger(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    # Swagger sends the email in the "username" field
    credentials = UserLogin(email=form_data.username, password=form_data.password)
    try:
        user = authenticate_user(db, credentials)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
        )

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
    ip = request.client.host if request.client else "unknown"

    limited = is_rate_limited(
        f"forgot-password:email:{payload.email.lower()}", max_attempts=3
    ) or is_rate_limited(f"forgot-password:ip:{ip}", max_attempts=10)

    if not limited:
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
    ip = request.client.host if request.client else "unknown"

    if is_rate_limited(
        f"reset-password:email:{payload.email.lower()}", max_attempts=10
    ) or is_rate_limited(f"reset-password:ip:{ip}", max_attempts=20):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many attempts. Please try again later.",
        )

    try:
        reset_password_service(db, payload.email, payload.code, payload.new_password)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    return ResetPasswordResponse(message="Password updated successfully. You can now log in.")