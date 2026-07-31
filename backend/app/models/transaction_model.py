"""
Transaction Database Model

Stores:
- Income
- Expense
- User financial records
"""

from datetime import datetime, date, timezone
from decimal import Decimal

from sqlalchemy import (
    String,
    DateTime,
    Date,
    Numeric,
    ForeignKey,
    Enum,
    Index,
    Text
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column,
    relationship
)

from app.database import Base

import enum



# ======================================================
# Transaction Type Enum
# ======================================================

class TransactionType(str, enum.Enum):

    income = "income"

    expense = "expense"



class Transaction(Base):

    """
    User financial transaction table
    """

    __tablename__ = "transactions"


    # ======================================================
    # Primary Key
    # ======================================================

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )


    # ======================================================
    # Transaction Information
    # ======================================================

    title: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )


    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )


    amount: Mapped[Decimal] = mapped_column(
        Numeric(
            precision=12,
            scale=2
        ),
        nullable=False
    )


    category: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True
    )


    type: Mapped[TransactionType] = mapped_column(
        Enum(TransactionType),
        nullable=False,
        index=True
    )


    transaction_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
        index=True
    )



    # ======================================================
    # Ownership
    # ======================================================

    user_id: Mapped[int] = mapped_column(
        ForeignKey(
            "users.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )



    # ======================================================
    # Audit Fields
    # ======================================================

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )


    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )



    # ======================================================
    # Relationship
    # ======================================================

    user = relationship(
        "User",
        back_populates="transactions"
    )



    # ======================================================
    # Query Optimization
    # ======================================================

    __table_args__ = (

        Index(
            "idx_transaction_user_date",
            "user_id",
            "transaction_date"
        ),

        Index(
            "idx_transaction_user_type",
            "user_id",
            "type"
        ),

    )
