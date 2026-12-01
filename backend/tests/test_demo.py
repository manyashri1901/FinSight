from datetime import date

from app.database import SessionLocal
from app.models.transaction_model import Transaction
from app.services.demo_service import DEMO_EMAIL, ensure_demo_user, previous_months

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


def test_previous_months_crosses_a_year_boundary():
    assert previous_months(date(2027, 2, 1)) == [(2026, 11), (2026, 12), (2027, 1)]


def test_demo_has_three_months_of_indian_transactions(client):
    headers = demo_headers(client)
    summary = client.get("/analytics/monthly-summary", headers=headers).json()

    assert len(summary) == 3
    assert all(m["income"] >= 85000 and 0 < m["expense"] < m["income"] for m in summary)

    rows = client.get("/transactions", headers=headers).json()
    titles = {r["title"] for r in rows}
    assert {"Salary credit", "House rent", "Metro card recharge", "Netflix"} <= titles
    assert any(t.startswith(("Swiggy", "Zomato")) for t in titles)
    assert any("electricity" in t for t in titles)


def test_demo_login_does_not_duplicate_data(client):
    first = demo_headers(client)
    count = len(client.get("/transactions", headers=first).json())
    second = demo_headers(client)
    assert len(client.get("/transactions", headers=second).json()) == count


def test_demo_data_is_rebuilt_when_the_month_changes(client):
    with SessionLocal() as db:
        user = ensure_demo_user(db, date(2026, 12, 5))
        ensure_demo_user(db, date(2027, 1, 5))
        months = {
            t.transaction_date.strftime("%Y-%m")
            for t in db.query(Transaction).filter(Transaction.user_id == user.id)
        }
    assert months == {"2026-10", "2026-11", "2026-12"}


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
