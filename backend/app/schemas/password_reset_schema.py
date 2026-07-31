"""
Password reset schemas — forgot-password / reset-password requests.
"""

from pydantic import BaseModel, EmailStr, Field


class ForgotPasswordRequest(BaseModel):

    email: EmailStr


class ForgotPasswordResponse(BaseModel):

    message: str


class ResetPasswordRequest(BaseModel):

    email: EmailStr

    code: str = Field(..., min_length=6, max_length=6, pattern=r"^\d{6}$")

    new_password: str = Field(..., min_length=8, max_length=128)


class ResetPasswordResponse(BaseModel):

    message: str
