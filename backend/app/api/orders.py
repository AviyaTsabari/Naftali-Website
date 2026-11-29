from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from app.auth import AdminIdentity, require_admin
from app.schemas import Order
from app.services import orders

router = APIRouter(prefix="/orders", tags=["orders"])


@router.get("", response_model=list[Order])
def read_orders(
    _admin: Annotated[AdminIdentity, Depends(require_admin)],
) -> list[Order]:
    return orders.list_orders()


@router.get("/{order_id}", response_model=Order)
def read_order(
    order_id: str,
    _admin: Annotated[AdminIdentity, Depends(require_admin)],
) -> Order:
    order = orders.get_order(order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return order
