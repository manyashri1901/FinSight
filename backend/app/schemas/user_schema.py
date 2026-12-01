"""
User Schemas

Handles:
- User registration validation
- Login validation
- API responses
- JWT responses
"""

from datetime import datetime

from pydantic import (
    BaseModel,
    EmailStr,
    ConfigDict,
    Field
)



# ======================================================
# Base User Schema
# ======================================================

class UserBase(BaseModel):

    username: str = Field(
        ...,
        min_length=3,
        max_length=50
    )


    email: EmailStr



# ======================================================
# Registration Input
# ======================================================

class UserCreate(UserBase):

    password: str = Field(
        ...,
        min_length=8,
        max_length=128
    )


    turnstile_token: str = Field(default="")



# ======================================================
# Login Input
# ======================================================

class UserLogin(BaseModel):

    email: EmailStr


    password: str


    turnstile_token: str = Field(default="")



# ======================================================
# User API Response
# ======================================================

class UserResponse(UserBase):

    id: int

    is_active: bool

    is_verified: bool

    is_demo: bool

    currency: str

    timezone: str

    created_at: datetime


    model_config = ConfigDict(
        from_attributes=True
    )



# ======================================================
# JWT Token Response
# ======================================================

class TokenResponse(BaseModel):

    access_token: str

    token_type: str = "bearer"

    user: UserResponse