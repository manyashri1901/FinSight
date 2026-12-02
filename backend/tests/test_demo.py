from datetime import date

from app.database import SessionLocal
from app.models.transaction_model import Transaction
from app.services import demo_service
from app.services.demo_service import (
    DEMO_EMAIL,
    build_transactions,
    covered_months,
    ensure_demo_user,
)

TXN = {
    "title": "Hack",
    "amount": 1,
    "category": "Other",
    "type": "expense",
    "transaction_date": "2026-09-10",
}


def demo_headers(client):
    response = client.post("/auth/demo")
    assert response.status_code == 200, response.text
    assert response.json()["user"]["is_demo"] is True
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def stored_months(user_id):
    with SessionLocal() as db:
        return {
            t.transaction_date.strftime("%Y-%m")
            for t in db.query(Transaction).filter(Transaction.user_id == user_id)
        }


def test_covered_months_are_the_current_month_and_the_five_before_it():
    assert covered_months(date(2026, 12, 2)) == [
        (2026, 7), (2026, 8), (2026, 9), (2026, 10), (2026, 11), (2026, 12),
    ]


def test_covered_months_cross_a_year_boundary():
    assert covered_months(date(2027, 2, 1)) == [
        (2026, 9), (2026, 10), (2026, 11), (2026, 12), (2027, 1), (2027, 2),
    ]


def test_nothing_is_dated_in_the_future():
    for today in (date(2026, 12, 1), date(2026, 12, 2), date(2026, 12, 15), date(2026, 12, 31)):
        rows = build_transactions(2026, 12, today)
        assert rows and all(r["transaction_date"] <= today for r in rows)


def test_the_first_day_of_a_month_already_has_income_and_spending():
    rows = build_transactions(2026, 12, date(2026, 12, 1))
    kinds = {(r["type"].value, r["category"]) for r in rows}
    assert ("income", "Salary") in kinds and ("expense", "Rent") in kinds


def test_demo_has_six_months_of_indian_transactions(client):
    headers = demo_headers(client)
    summary = client.get("/analytics/monthly-summary", headers=headers).json()

    assert len(summary) == 6
    assert all(m["income"] >= 85000 for m in summary)
    # Complete months spend less than they earn; the current one is only partly done
    assert all(0 < m["expense"] < m["income"] for m in summary[:-1])

    rows = client.get("/transactions", headers=headers).json()
    titles = {r["title"] for r in rows}
    assert {"Salary credit", "House rent", "Metro card recharge", "Netflix"} <= titles
    assert any(t.startswith(("Swiggy", "Zomato")) for t in titles)
    assert any("electricity" in t for t in titles)
    categories = {r["category"] for r in rows if r["type"] == "expense"}
    assert {"Rent", "Groceries", "Food delivery", "Transport", "Utilities",
            "Subscriptions", "Shopping", "Health", "Entertainment"} <= categories


def test_demo_data_is_realistic_in_size(client):
    rows = client.get("/transactions", headers=demo_headers(client)).json()
    assert 150 <= len(rows) <= 400
    assert all(0 < float(r["amount"]) < 100000 for r in rows)


def test_demo_login_does_not_duplicate_data(client):
    first = demo_headers(client)
    count = len(client.get("/transactions", headers=first).json())
    second = demo_headers(client)
    assert len(client.get("/transactions", headers=second).json()) == count


def test_demo_data_is_rebuilt_when_the_month_changes(client):
    with SessionLocal() as db:
        user = ensure_demo_user(db, date(2026, 12, 5))
        user_id = user.id
    assert stored_months(user_id) == {
        "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12",
    }

    with SessionLocal() as db:
        ensure_demo_user(db, date(2027, 1, 5))
    assert stored_months(user_id) == {
        "2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01",
    }


def test_demo_data_grows_as_the_month_goes_on(client):
    with SessionLocal() as db:
        early = ensure_demo_user(db, date(2026, 12, 3))
        user_id = early.id
        early_count = db.query(Transaction).filter(Transaction.user_id == user_id).count()

    with SessionLocal() as db:
        ensure_demo_user(db, date(2026, 12, 20))
        later_count = db.query(Transaction).filter(Transaction.user_id == user_id).count()
        latest = max(
            t.transaction_date for t in db.query(Transaction).filter(Transaction.user_id == user_id)
        )

    assert later_count > early_count
    assert latest <= date(2026, 12, 20)


def test_demo_data_is_left_alone_when_it_is_already_current(client, monkeypatch):
    with SessionLocal() as db:
        ensure_demo_user(db, date(2026, 12, 10))

    def must_not_rebuild(*args, **kwargs):
        raise AssertionError("rebuilt data that was already current")

    monkeypatch.setattr(demo_service.Transaction, "__init__", must_not_rebuild)
    with SessionLocal() as db:
        ensure_demo_user(db, date(2026, 12, 10))


def test_demo_account_is_read_only(client):
    headers = demo_headers(client)
    before = client.get("/transactions", headers=headers).json()
    txn_id = before[0]["id"]

    assert client.post("/transactions", json=TXN, headers=headers).status_code == 403
    assert client.put(
        f"/transactions/{txn_id}", json={"title": "Changed"}, headers=headers
    ).status_code == 403
    assert client.delete(f"/transactions/{txn_id}", headers=headers).status_code == 403
    assert client.get("/transactions", headers=headers).json() == before


def test_nobody_can_claim_or_reset_the_demo_email(client, sent_codes):
    signup = client.post(
        "/auth/signup",
        json={
            "username": "squatter",
            "email": DEMO_EMAIL,
            "password": "password123",
            "turnstile_token": "ok",
        },
    )
    assert signup.status_code == 400

    demo_headers(client)
    client.post("/auth/forgot-password", json={"email": DEMO_EMAIL})
    assert sent_codes == []


def test_demo_does_not_expose_other_users(client, make_user):
    alice = make_user()
    client.post("/transactions", json={**TXN, "title": "Alice private"}, headers=alice)
    headers = demo_headers(client)
    titles = {t["title"] for t in client.get("/transactions", headers=headers).json()}
    assert "Alice private" not in titles


def test_demo_login_is_rate_limited(client):
    statuses = [client.post("/auth/demo").status_code for _ in range(31)]
    assert statuses == [200] * 30 + [429]
