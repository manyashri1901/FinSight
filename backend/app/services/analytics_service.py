"""
Analytics service: SQL-side aggregation of a user's transactions for charts.
"""

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.transaction_model import Transaction, TransactionType


def get_monthly_summary(db: Session, user_id: int) -> list[dict]:
    """
    Income vs. expense totals per calendar month, plus a running
    cumulative net balance across those months (chronological order).
    """

    month_expr = func.date_trunc("month", Transaction.transaction_date)

    rows = (
        db.query(
            month_expr.label("month"),
            Transaction.type,
            func.sum(Transaction.amount).label("total"),
        )
        .filter(Transaction.user_id == user_id)
        .group_by("month", Transaction.type)
        .order_by("month")
        .all()
    )

    by_month: dict[str, dict[str, float]] = {}
    for row in rows:
        key = row.month.strftime("%Y-%m")
        bucket = by_month.setdefault(key, {"income": 0.0, "expense": 0.0})
        bucket[row.type.value] = float(row.total)

    cumulative_balance = 0.0
    result = []
    for month in sorted(by_month.keys()):
        income = by_month[month]["income"]
        expense = by_month[month]["expense"]
        net = income - expense
        cumulative_balance += net

        result.append(
            {
                "month": month,
                "income": income,
                "expense": expense,
                "net": net,
                "cumulative_balance": cumulative_balance,
            }
        )

    return result


def get_category_breakdown(db: Session, user_id: int) -> list[dict]:
    """
    Total expense amount per category, largest first. Income has no
    categories in this app's model, so this is expense-only by design.
    """

    rows = (
        db.query(
            Transaction.category,
            func.sum(Transaction.amount).label("total"),
        )
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == TransactionType.expense,
        )
        .group_by(Transaction.category)
        .order_by(func.sum(Transaction.amount).desc())
        .all()
    )

    return [{"category": row.category, "amount": float(row.total)} for row in rows]
