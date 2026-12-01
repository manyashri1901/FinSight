"""
The demo account: a shared, read-only user filled with sample data.

The data always covers the three complete calendar months before today, so it
never goes stale. It is rebuilt on the first demo login of each new month.
"""

import random
import secrets
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal

from sqlalchemy import func, text
from sqlalchemy.orm import Session

from app.models.transaction_model import Transaction, TransactionType
from app.models.user_model import User
from app.utils.security import get_password_hash

# example.com is reserved, so this address can never belong to a real person
DEMO_EMAIL = "demo@example.com"
DEMO_USERNAME = "Demo User"
MONTHS_OF_DATA = 3

IST = timezone(timedelta(hours=5, minutes=30))

# Any constant works; it only has to be the same for every demo login
_SEED_LOCK_ID = 724_001


def today_in_india() -> date:
    return datetime.now(IST).date()


def previous_months(today: date, count: int = MONTHS_OF_DATA) -> list[tuple[int, int]]:
    """The `count` complete (year, month) pairs before today, oldest first."""
    year, month = today.year, today.month
    months = []
    for _ in range(count):
        month -= 1
        if month == 0:
            year, month = year - 1, 12
        months.append((year, month))
    return months[::-1]


def build_transactions(year: int, month: int) -> list[dict]:
    """
    One month of realistic transactions. Seeded by the month, so rebuilding the
    same month always gives the same figures. Only days 1-28 are used.
    """
    rng = random.Random(year * 100 + month)
    rows: list[dict] = []

    def add(day, title, category, amount, kind=TransactionType.expense):
        rows.append(
            {
                "title": title,
                "category": category,
                "amount": Decimal(amount),
                "type": kind,
                "transaction_date": date(year, month, day),
            }
        )

    def between(low, high):
        return rng.randint(low, high)

    def days(count, low=1, high=28):
        return sorted(rng.sample(range(low, high + 1), count))

    add(1, "Salary credit", "Salary", 85000, TransactionType.income)
    if month % 3 != 1:
        add(between(14, 24), "Freelance design work", "Freelance",
            between(16, 36) * 500, TransactionType.income)

    add(3, "House rent", "Rent", 22000)
    add(between(8, 12), "BESCOM electricity bill", "Utilities", between(1150, 2300))
    add(5, "ACT Fibernet broadband", "Utilities", 999)
    add(7, "Jio mobile recharge", "Utilities", 349)

    add(4, "Netflix", "Subscriptions", 649)
    add(12, "Spotify Premium", "Subscriptions", 139)
    add(18, "YouTube Premium", "Subscriptions", 149)

    shops = ["BigBasket", "Blinkit", "DMart", "Zepto", "Local kirana store"]
    for day in days(5):
        add(day, rng.choice(shops), "Groceries", between(480, 2400))
    add(2, "DMart monthly groceries", "Groceries", between(3200, 4600))

    for day in days(7):
        add(day, rng.choice(["Swiggy order", "Zomato order"]),
            "Food delivery", between(180, 640))

    for day in days(2, 6, 27):
        add(day, rng.choice(["Dinner at Truffles", "Meghana Foods", "Third Wave Coffee"]),
            "Dining out", between(380, 1650))

    for day in (2, 16):
        add(day, "Metro card recharge", "Transport", 500)
    for day in days(5):
        add(day, rng.choice(["Uber ride", "Uber ride", "Rapido ride", "Ola ride"]),
            "Transport", between(90, 460))

    for day in days(2, 5, 26):
        add(day, rng.choice(["Amazon order", "Myntra order", "Flipkart order", "Decathlon"]),
            "Shopping", between(550, 3200))

    add(between(9, 25), "Apollo Pharmacy", "Health", between(220, 1100))
    add(between(6, 27), "BookMyShow tickets", "Entertainment", between(350, 900))

    return rows


def _expected_months(today: date) -> set[str]:
    return {f"{y:04d}-{m:02d}" for y, m in previous_months(today)}


def _is_up_to_date(db: Session, user: User, today: date) -> bool:
    found = {
        row[0]
        for row in db.query(func.to_char(Transaction.transaction_date, "YYYY-MM"))
        .filter(Transaction.user_id == user.id)
        .distinct()
    }
    return found == _expected_months(today)


def ensure_demo_user(db: Session, today: date | None = None) -> User:
    """Create the demo user if needed and make sure its data is current."""
    today = today or today_in_india()

    # Held until commit: two first-time visitors can't both seed the data
    db.execute(text("SELECT pg_advisory_xact_lock(:id)"), {"id": _SEED_LOCK_ID})

    user = db.query(User).filter(User.email == DEMO_EMAIL).first()

    if user is None:
        user = User(
            username=DEMO_USERNAME,
            email=DEMO_EMAIL,
            # Nobody knows this password; the only way in is /auth/demo
            hashed_password=get_password_hash(secrets.token_urlsafe(32)),
            is_demo=True,
            currency="INR",
            timezone="Asia/Kolkata",
        )
        db.add(user)
        db.flush()
    elif not user.is_demo:
        raise RuntimeError(
            f"A regular account already uses {DEMO_EMAIL}; refusing to modify it."
        )

    if not _is_up_to_date(db, user, today):
        db.query(Transaction).filter(Transaction.user_id == user.id).delete(
            synchronize_session=False
        )
        for year, month in previous_months(today):
            db.add_all(
                Transaction(user_id=user.id, **row)
                for row in build_transactions(year, month)
            )

    db.commit()
    db.refresh(user)
    return user
