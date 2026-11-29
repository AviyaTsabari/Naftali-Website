import os

import pytest

# Configure a single admin before the app modules read environment values.
os.environ.setdefault("ADMIN_USERNAME", "admin")
os.environ.setdefault("ADMIN_PASSWORD", "test-password")
os.environ.setdefault("ADMIN_TOKEN_SECRET", "test-secret-key-for-jwt")
os.environ["DATABASE_URL"] = ""

import app.auth as auth
from app.services.catalog import reset_memory_catalog
from app.services.orders import reset_memory_orders

auth.ADMIN_USERNAME = os.environ["ADMIN_USERNAME"]
auth.ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]
auth.ADMIN_TOKEN_SECRET = os.environ["ADMIN_TOKEN_SECRET"]


@pytest.fixture(autouse=True)
def _reset_admin_state() -> None:
    reset_memory_catalog()
    reset_memory_orders()
    yield
    reset_memory_catalog()
    reset_memory_orders()
