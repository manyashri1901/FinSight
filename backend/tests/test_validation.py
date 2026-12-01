"""Transaction input validation (B1, B2) and new-account defaults (F12)."""

import json

import pytest
from sqlalchemy import text

from app.database import engine

TXN = {
    "title": "Rent",
    "amount": 100,
    "category": "Rent",
    "type": "expense",
    "transaction_date": "2026-09-10",
}

REQUIRED_FIELDS = ["title", "amount", "type", "category", "transaction_date"]


@pytest.fixture
def alice(make_user):
    return make_user()


@pytest.fixture
def txn_id(client, alice):
    return client.post("/transactions", json=TXN, headers=alice).json()["id"]


def send_amount(client, headers, method, path, raw_amount, body=TXN):
    """Sends the amount as raw JSON text, so values like NaN arrive unchanged."""
    payload = json.dumps({**body, "amount": "__AMOUNT__"}).replace(
        '"__AMOUNT__"', raw_amount
    )
    return client.request(
        method,
        path,
        content=payload,
        headers={**headers, "Content-Type": "application/json"},
    )


def assert_clear_422(response, field):
    assert response.status_code == 422, response.text
    errors = response.json()["detail"]
    assert any(e["loc"] == ["body", field] and e["msg"] for e in errors), errors


def stored(client, headers):
    return client.get("/transactions", headers=headers).json()


# -------------------------------------------------------------- B1: amounts

INVALID_AMOUNTS = [
    "0",
    "-5",
    "0.001",  # used to be saved as 0.00
    "10.555",  # used to be silently rounded
    "10000000000",  # 11 digits before the point; the column holds 10
    "100000000000",
    "12345678901.23",
    '"abc"',
    '""',
    "true",
    "[1]",
    "NaN",
    "Infinity",
    "-Infinity",
    "1e400",
    '"NaN"',
    '"Infinity"',
]


@pytest.mark.parametrize("raw", INVALID_AMOUNTS)
def test_create_rejects_invalid_amount(client, alice, raw):
    response = send_amount(client, alice, "POST", "/transactions", raw)

    assert_clear_422(response, "amount")
    assert stored(client, alice) == []


@pytest.mark.parametrize("raw", INVALID_AMOUNTS)
def test_update_rejects_invalid_amount(client, alice, txn_id, raw):
    response = send_amount(client, alice, "PUT", f"/transactions/{txn_id}", raw, body={})

    assert_clear_422(response, "amount")
    assert stored(client, alice)[0]["amount"] == "100.00"


@pytest.mark.parametrize(
    ("raw", "saved"),
    [
        ("0.01", "0.01"),
        ("19.9", "19.90"),
        ("100", "100.00"),
        ('"2500.50"', "2500.50"),
        ("9999999999.99", "9999999999.99"),  # the largest the column holds
        ('"9999999999.99"', "9999999999.99"),
    ],
)
def test_create_accepts_valid_amount(client, alice, raw, saved):
    response = send_amount(client, alice, "POST", "/transactions", raw)

    assert response.status_code == 201, response.text
    assert response.json()["amount"] == saved


def test_non_finite_number_elsewhere_in_the_body_is_also_a_422(client, alice):
    response = client.post(
        "/transactions",
        content='{"title": NaN}',
        headers={**alice, "Content-Type": "application/json"},
    )
    assert response.status_code == 422


def test_a_zero_row_saved_by_the_old_bug_does_not_break_the_list(client, alice, txn_id):
    # Before the fix, posting 0.001 returned 500 but still saved 0.00
    with engine.begin() as conn:
        conn.execute(text("UPDATE transactions SET amount = 0"))

    listing = client.get("/transactions", headers=alice)

    assert listing.status_code == 200
    assert listing.json()[0]["amount"] == "0.00"
    assert client.get(f"/transactions/{txn_id}", headers=alice).status_code == 200
    # ...and the user can repair or remove it
    fixed = client.put(f"/transactions/{txn_id}", json={"amount": 5}, headers=alice)
    assert fixed.status_code == 200
    assert client.delete(f"/transactions/{txn_id}", headers=alice).status_code == 204


# --------------------------------------------------- B2: nulls in an update

@pytest.mark.parametrize("field", REQUIRED_FIELDS)
def test_update_rejects_explicit_null(client, alice, txn_id, field):
    before = stored(client, alice)

    response = client.put(f"/transactions/{txn_id}", json={field: None}, headers=alice)

    assert_clear_422(response, field)
    assert "cannot be null" in response.json()["detail"][0]["msg"]
    assert stored(client, alice) == before


def test_one_null_rejects_the_whole_update(client, alice, txn_id):
    response = client.put(
        f"/transactions/{txn_id}",
        json={"title": "Changed", "amount": None},
        headers=alice,
    )

    assert_clear_422(response, "amount")
    assert stored(client, alice)[0]["title"] == "Rent"


def test_partial_update_leaves_other_fields_alone(client, alice, txn_id):
    response = client.put(
        f"/transactions/{txn_id}", json={"title": "New title"}, headers=alice
    )

    assert response.status_code == 200
    assert response.json()["title"] == "New title"
    assert response.json()["amount"] == "100.00"
    assert response.json()["category"] == "Rent"


def test_description_can_still_be_cleared_with_null(client, alice, txn_id):
    client.put(f"/transactions/{txn_id}", json={"description": "note"}, headers=alice)

    response = client.put(
        f"/transactions/{txn_id}", json={"description": None}, headers=alice
    )

    assert response.status_code == 200
    assert response.json()["description"] is None


# ------------------------------------------------------- F12: default currency

def test_new_accounts_use_inr(client, alice):
    assert client.get("/auth/me", headers=alice).json()["currency"] == "INR"
    with engine.connect() as conn:
        assert conn.execute(text("SELECT currency FROM users")).scalar() == "INR"
