"""
Transaction routes — full CRUD, all protected by JWT auth.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user_model import User
from app.schemas.transaction_schema import (
    TransactionCreate,
    TransactionUpdate,
    TransactionResponse,
)
from app.services import transaction_service
from app.utils.dependencies import get_current_user


router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.post(
    "",
    response_model=TransactionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create(
    data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return transaction_service.create_transaction(db, current_user.id, data)


@router.get("", response_model=list[TransactionResponse])
def list_all(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return transaction_service.get_transactions(db, current_user.id)


@router.get("/{txn_id}", response_model=TransactionResponse)
def get_one(
    txn_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    txn = transaction_service.get_transaction(db, current_user.id, txn_id)
    if txn is None:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return txn


@router.put("/{txn_id}", response_model=TransactionResponse)
def update(
    txn_id: int,
    data: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    txn = transaction_service.update_transaction(db, current_user.id, txn_id, data)
    if txn is None:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return txn


@router.delete("/{txn_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete(
    txn_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ok = transaction_service.delete_transaction(db, current_user.id, txn_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Transaction not found")