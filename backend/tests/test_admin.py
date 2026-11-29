from fastapi.testclient import TestClient

from app.main import app
from app.services.orders import MOCK_ORDERS

client = TestClient(app)


def _login() -> str:
    response = client.post(
        "/auth/login",
        json={"username": "admin", "password": "test-password"},
    )
    assert response.status_code == 200
    return response.json()["access_token"]


def _auth_headers() -> dict[str, str]:
    return {"Authorization": f"Bearer {_login()}"}


def test_login_rejects_bad_credentials() -> None:
    response = client.post(
        "/auth/login",
        json={"username": "admin", "password": "wrong"},
    )
    assert response.status_code == 401


def test_admin_me_requires_token() -> None:
    response = client.get("/auth/me")
    assert response.status_code == 401


def test_product_crud_requires_auth_and_works() -> None:
    unauthorized = client.post(
        "/products",
        json={
            "name": "דגם חדש",
            "category": "mezuzahs",
            "price": 120,
            "description": "תיאור",
            "available": True,
        },
    )
    assert unauthorized.status_code == 401

    created = client.post(
        "/products",
        headers=_auth_headers(),
        json={
            "id": "prod-admin-new",
            "name": "דגם חדש",
            "category": "mezuzahs",
            "price": 120,
            "description": "תיאור",
            "available": True,
        },
    )
    assert created.status_code == 201
    assert created.json()["id"] == "prod-admin-new"

    updated = client.put(
        "/products/prod-admin-new",
        headers=_auth_headers(),
        json={"price": 150, "available": False},
    )
    assert updated.status_code == 200
    assert updated.json()["price"] == 150
    assert updated.json()["available"] is False

    public = client.get("/products/prod-admin-new")
    assert public.status_code == 200
    assert public.json()["price"] == 150

    deleted = client.delete("/products/prod-admin-new", headers=_auth_headers())
    assert deleted.status_code == 204
    assert client.get("/products/prod-admin-new").status_code == 404


def test_poem_crud_works_for_admin() -> None:
    created = client.post(
        "/poems",
        headers=_auth_headers(),
        json={
            "id": "poem-admin-new",
            "date": "כ״ט בחשון תשפ״ו",
            "title": "שיר חדש",
            "body": "גוף השיר לדוגמה",
        },
    )
    assert created.status_code == 201

    updated = client.put(
        "/poems/poem-admin-new",
        headers=_auth_headers(),
        json={"title": "שיר מעודכן"},
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "שיר מעודכן"

    deleted = client.delete("/poems/poem-admin-new", headers=_auth_headers())
    assert deleted.status_code == 204


def test_orders_are_admin_only_and_include_details() -> None:
    assert client.get("/orders").status_code == 401

    listing = client.get("/orders", headers=_auth_headers())
    assert listing.status_code == 200
    payload = listing.json()
    assert len(payload) == len(MOCK_ORDERS)
    assert payload[0]["id"]

    detail = client.get(f"/orders/{MOCK_ORDERS[0].id}", headers=_auth_headers())
    assert detail.status_code == 200
    body = detail.json()
    assert body["customer_name"] == MOCK_ORDERS[0].customer_name
    assert body["items"]
    assert body["items"][0]["product_id"]

    missing = client.get("/orders/missing", headers=_auth_headers())
    assert missing.status_code == 404
