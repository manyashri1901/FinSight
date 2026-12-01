"""
Reusable FastAPI dependencies, currently: get_current_user.
"""

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user_model import User
from app.utils.security import decode_access_token


# Swagger's "Authorize" button accepts a token obtained from /auth/login
bearer_scheme = HTTPBearer(auto_error=False)

SAFE_METHODS = ("GET", "HEAD", "OPTIONS")

DEMO_READ_ONLY_MESSAGE = (
    "The demo account is read-only. Create an account to add your own transactions."
)


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if credentials is None:
        raise credentials_error

    payload = decode_access_token(credentials.credentials)
    if payload is None:
        raise credentials_error

    try:
        user_id = int(payload["sub"])
    except (KeyError, TypeError, ValueError):
        raise credentials_error

    user = db.query(User).filter(User.id == user_id).first()
    if user is None or not user.is_active:
        raise credentials_error

    # Tokens issued before the last password reset carry an older version
    if payload.get("ver") != user.token_version:
        raise credentials_error

    # Enforced here so that every signed-in route, including future ones,
    # is read-only for the demo account
    if user.is_demo and request.method not in SAFE_METHODS:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=DEMO_READ_ONLY_MESSAGE,
        )

    return user
