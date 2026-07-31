"""
JWT Authentication Utility

Handles:
- Creating access tokens
- Verifying tokens
- Extracting user information
"""


from datetime import datetime, timedelta, timezone

from jose import jwt, JWTError

from fastapi import HTTPException, status

from app.config import settings



# ==================================================
# Create JWT Access Token
# ==================================================

def create_access_token(
    data: dict
):
    """
    Creates JWT token.

    Payload example:

    {
        "user_id": 1
    }

    """

    payload = data.copy()



    # Expiry time

    expire = (
        datetime.now(timezone.utc)
        +
        timedelta(
            minutes=
            settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )
    )


    payload.update(
        {
            "exp": expire
        }
    )



    token = jwt.encode(
        payload,
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM
    )


    return token





# ==================================================
# Verify JWT Token
# ==================================================

def verify_access_token(
    token: str
):
    """
    Validate JWT.

    Returns:
        payload

    Raises:
        401 if invalid
    """


    try:

        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[
                settings.ALGORITHM
            ]
        )


        return payload



    except JWTError:


        raise HTTPException(

            status_code=status.HTTP_401_UNAUTHORIZED,

            detail="Invalid or expired token",

            headers={
                "WWW-Authenticate": "Bearer"
            }
        )





# ==================================================
# Extract User ID
# ==================================================

def get_user_id_from_token(
    token: str
):
    """
    Extract user id from JWT.
    """


    payload = verify_access_token(
        token
    )


    user_id = payload.get(
        "user_id"
    )


    if user_id is None:

        raise HTTPException(

            status_code=401,

            detail="Invalid token payload"
        )


    return int(user_id)