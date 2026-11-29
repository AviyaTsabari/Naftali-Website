from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.auth import AdminIdentity, require_admin
from app.data import CATEGORIES
from app.schemas import Product, ProductCreate, ProductUpdate
from app.services import catalog

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=list[Product])
def read_products(category: str | None = Query(default=None)) -> list[Product]:
    if category is not None and category not in CATEGORIES:
        raise HTTPException(status_code=400, detail="Unknown product category")
    return catalog.list_products(category)


@router.get("/{product_id}", response_model=Product)
def read_product(product_id: str) -> Product:
    product = catalog.get_product(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.post("", response_model=Product, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    _admin: Annotated[AdminIdentity, Depends(require_admin)],
) -> Product:
    try:
        return catalog.create_product(payload)
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@router.put("/{product_id}", response_model=Product)
def update_product(
    product_id: str,
    payload: ProductUpdate,
    _admin: Annotated[AdminIdentity, Depends(require_admin)],
) -> Product:
    product = catalog.update_product(product_id, payload)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: str,
    _admin: Annotated[AdminIdentity, Depends(require_admin)],
) -> None:
    if not catalog.delete_product(product_id):
        raise HTTPException(status_code=404, detail="Product not found")
