"""
Password reset service: generate and verify 6-digit email codes.
"""

import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.models.user_model import User
from app.models.password_reset_model import PasswordResetCode
from app.utils.security import get_password_hash, verify_password
from app.utils.resend_client import send_reset_code_email

CODE_TTL_MINUTES = 10


def _generate_code() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def request_password_reset(db: Session, email: str) -> None:
    user = db.query(User).filter(User.email == email).first()
    if user is None or user.is_demo:
        # Deliberately silent — the route always returns a generic
        # message so this endpoint can't be used to enumerate accounts.
        return

    code = _generate_code()

    # Only the newest code is ever valid
    _invalidate_codes(db, user.id)

    reset_code = PasswordResetCode(
        user_id=user.id,
        code_hash=get_password_hash(code),
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=CODE_TTL_MINUTES),
    )
    db.add(reset_code)
    db.commit()

    sent = send_reset_code_email(user.email, code)
    if sent:
        print(f"[PASSWORD RESET] Reset code email sent to {user.email}", flush=True)
    else:
        print(
            f"[PASSWORD RESET] Failed to send reset code email to {user.email} "
            "- see the [RESEND ERROR] line above for the actual cause",
            flush=True,
        )


def reset_password(db: Session, email: str, code: str, new_password: str) -> None:
    # Lock the user row so two simultaneous resets can't both succeed
    user = db.query(User).filter(User.email == email).with_for_update().first()
    if user is None or not user.is_active or user.is_demo:
        raise ValueError("Invalid or expired code")

    now = datetime.now(timezone.utc)

    candidates = (
        db.query(PasswordResetCode)
        .filter(
            PasswordResetCode.user_id == user.id,
            PasswordResetCode.used.is_(False),
            PasswordResetCode.expires_at > now,
        )
        .order_by(PasswordResetCode.created_at.desc())
        .all()
    )

    matched = next(
        (candidate for candidate in candidates if verify_password(code, candidate.code_hash)),
        None,
    )

    if matched is None:
        raise ValueError("Invalid or expired code")

    _invalidate_codes(db, user.id)
    user.hashed_password = get_password_hash(new_password)
    # Sign out every existing session
    user.token_version += 1
    db.commit()


def _invalidate_codes(db: Session, user_id: int) -> None:
    db.query(PasswordResetCode).filter(
        PasswordResetCode.user_id == user_id,
        PasswordResetCode.used.is_(False),
    ).update({PasswordResetCode.used: True}, synchronize_session=False)
