"""
Auth service: signup and login business logic.
"""

from sqlalchemy.orm import Session

from app.models.user_model import User
from app.schemas.user_schema import UserCreate, UserLogin
from app.utils.security import (
    get_password_hash,
    verify_password,
    create_access_token,
)


def register_user(db: Session, user_in: UserCreate) -> User:
    # Reject duplicate email
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise ValueError("Email already registered")

    user = User(
        username=user_in.username,
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, credentials: UserLogin) -> User:
    user = db.query(User).filter(User.email == credentials.email).first()

    if not user or not verify_password(credentials.password, user.hashed_password):
        raise ValueError("Invalid email or password")

    if not user.is_active:
        raise ValueError("Account is inactive")

    return user


def create_user_token(user: User) -> str:
    # 'sub' must be a string per the JWT spec
    return create_access_token(
        data={"sub": str(user.id), "ver": user.token_version}
    )