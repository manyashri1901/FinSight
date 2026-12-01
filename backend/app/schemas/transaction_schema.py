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
    ConfigDict,
    field_validator
)

from app.models.transaction_model import TransactionType


# Matches the Numeric(12, 2) column: up to 10 digits before the point and 2
# after. Without this, large values crash the database and small ones are
# silently rounded.
AMOUNT_LIMITS = {
    "gt": 0,
    "max_digits": 12,
    "decimal_places": 2
}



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
        **AMOUNT_LIMITS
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
        **AMOUNT_LIMITS
    )


    category: str | None = Field(
        None,
        min_length=2,
        max_length=50
    )


    type: TransactionType | None = None


    transaction_date: date | None = None


    description: str | None = None


    # A field may be left out of an update, but these columns can't be empty,
    # so sending null is an error. (Validators don't run for omitted fields.)
    # "description" is optional and may be cleared with null.
    @field_validator(
        "title",
        "amount",
        "category",
        "type",
        "transaction_date",
        mode="before"
    )
    @classmethod
    def reject_explicit_null(cls, value, info):
        if value is None:
            raise ValueError(f"{info.field_name} cannot be null")
        return value



# ======================================================
# Response
# ======================================================

class TransactionResponse(TransactionBase):

    # No input limits on the way out. An old bug could store 0.00, and one
    # such row must not make the whole list fail to load.
    amount: Decimal

    id: int

    user_id: int

    created_at: datetime

    updated_at: datetime


    model_config = ConfigDict(
        from_attributes=True
    )