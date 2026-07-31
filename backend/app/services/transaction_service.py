"""
Transaction service: CRUD logic, always scoped to the owning user.
"""

from sqlalchemy.orm import Session

from app.models.transaction_model import Transaction
from app.schemas.transaction_schema import TransactionCreate, TransactionUpdate


def create_transaction(db: Session, user_id: int, data: TransactionCreate) -> Transaction:
    txn = Transaction(**data.model_dump(), user_id=user_id)
    db.add(txn)
    db.commit()
    db.refresh(txn)
    return txn


def get_transactions(db: Session, user_id: int) -> list[Transaction]:
    return (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .order_by(Transaction.transaction_date.desc())
        .all()
    )


def get_transaction(db: Session, user_id: int, txn_id: int) -> Transaction | None:
    return (
        db.query(Transaction)
        .filter(Transaction.id == txn_id, Transaction.user_id == user_id)
        .first()
    )


def update_transaction(
    db: Session, user_id: int, txn_id: int, data: TransactionUpdate
) -> Transaction | None:
    txn = get_transaction(db, user_id, txn_id)
    if txn is None:
        return None

    # Only update fields the user actually sent
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(txn, field, value)

    db.commit()
    db.refresh(txn)
    return txn


def delete_transaction(db: Session, user_id: int, txn_id: int) -> bool:
    txn = get_transaction(db, user_id, txn_id)
    if txn is None:
        return False

    db.delete(txn)
    db.commit()
    return True