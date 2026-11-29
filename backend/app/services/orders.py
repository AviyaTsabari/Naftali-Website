import copy
import json
from datetime import datetime, timezone

from sqlalchemy import select

from app.database import OrderRow, SessionLocal
from app.schemas import Order, OrderItem

_memory_orders: list[Order] | None = None

MOCK_ORDERS: list[Order] = [
    Order(
        id="ord-1001",
        created_at=datetime(2026, 11, 20, 9, 30, tzinfo=timezone.utc),
        customer_name="נועה כהן",
        customer_email="noa@example.com",
        customer_phone="050-0000001",
        status="new",
        items=[
            OrderItem(
                product_id="prod-tamar",
                product_name="דגם תמר",
                price=100,
                quantity=1,
            )
        ],
        total=100,
        notes="איסוף עצמי",
    ),
    Order(
        id="ord-1002",
        created_at=datetime(2026, 11, 22, 14, 15, tzinfo=timezone.utc),
        customer_name="יואב לוי",
        customer_email="yoav@example.com",
        customer_phone="052-0000002",
        status="confirmed",
        items=[
            OrderItem(
                product_id="prod-hanukkiah-sample-a",
                product_name="דגם לדוגמה א׳",
                price=100,
                quantity=1,
            ),
            OrderItem(
                product_id="prod-mezuzah-sample",
                product_name="דגם לדוגמה",
                price=100,
                quantity=1,
            ),
        ],
        total=200,
        notes="",
    ),
    Order(
        id="ord-1003",
        created_at=datetime(2026, 11, 25, 11, 0, tzinfo=timezone.utc),
        customer_name="מאיה אברהם",
        customer_email="maya@example.com",
        customer_phone="",
        status="fulfilled",
        items=[
            OrderItem(
                product_id="prod-furniture-sample-a",
                product_name="דגם לדוגמה א׳",
                price=100,
                quantity=1,
            )
        ],
        total=100,
        notes="נמסר",
    ),
]


def reset_memory_orders() -> None:
    global _memory_orders
    _memory_orders = [item.model_copy(deep=True) for item in MOCK_ORDERS]


def list_orders() -> list[Order]:
    orders = _load_orders()
    return sorted(orders, key=lambda item: item.created_at, reverse=True)


def get_order(order_id: str) -> Order | None:
    for item in _load_orders():
        if item.id == order_id:
            return item
    return None


def _load_orders() -> list[Order]:
    if SessionLocal is None:
        return copy.deepcopy(_ensure_memory_orders())

    try:
        with SessionLocal() as session:
            rows = session.scalars(select(OrderRow)).all()
            return [_order_from_row(row) for row in rows]
    except Exception:
        return copy.deepcopy(_ensure_memory_orders())


def _ensure_memory_orders() -> list[Order]:
    global _memory_orders
    if _memory_orders is None:
        _memory_orders = [item.model_copy(deep=True) for item in MOCK_ORDERS]
    return _memory_orders


def _order_from_row(row: OrderRow) -> Order:
    items_raw = json.loads(row.items_json)
    return Order(
        id=row.id,
        created_at=row.created_at,
        customer_name=row.customer_name,
        customer_email=row.customer_email,
        customer_phone=row.customer_phone,
        status=row.status,  # type: ignore[arg-type]
        items=[OrderItem.model_validate(item) for item in items_raw],
        total=row.total,
        notes=row.notes,
    )


def seed_orders_if_empty(session) -> None:
    if session.scalar(select(OrderRow.id).limit(1)) is not None:
        return
    for order in MOCK_ORDERS:
        session.add(
            OrderRow(
                id=order.id,
                created_at=order.created_at,
                customer_name=order.customer_name,
                customer_email=order.customer_email,
                customer_phone=order.customer_phone,
                status=order.status,
                items_json=json.dumps(
                    [item.model_dump() for item in order.items],
                    ensure_ascii=False,
                ),
                total=order.total,
                notes=order.notes,
            )
        )
