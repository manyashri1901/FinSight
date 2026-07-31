"""
Transaction Schemas

Handles:
- Transaction creation
- Updates
- API responses
- Validation
"""

from datetime import date, datetime
from decimal import Decimal

from pydantic import (
    BaseModel,
    Field,
    ConfigDict
)

from app.models.transaction_model import TransactionType



# ======================================================
# Base
# ======================================================

class TransactionBase(BaseModel):

    title: str = Field(
        ...,
        min_length=2,
        max_length=100
    )


    amount: Decimal = Field(
        ...,
        gt=0
    )


    category: str = Field(
        ...,
        min_length=2,
        max_length=50
    )


    type: TransactionType


    transaction_date: date


    description: str | None = None



# ======================================================
# Create Transaction
# ======================================================

class TransactionCreate(TransactionBase):

    pass



# ======================================================
# Update Transaction
# ======================================================

class TransactionUpdate(BaseModel):

    title: str | None = Field(
        None,
        min_length=2,
        max_length=100
    )


    amount: Decimal | None = Field(
        None,
        gt=0
    )


    category: str | None = Field(
        None,
        min_length=2,
        max_length=50
    )


    type: TransactionType | None = None


    transaction_date: date | None = None


    description: str | None = None



# ======================================================
# Response
# ======================================================

class TransactionResponse(TransactionBase):

    id: int

    user_id: int

    created_at: datetime

    updated_at: datetime


    model_config = ConfigDict(
        from_attributes=True
    )