from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

ProductCategory = Literal["mezuzahs", "hanukkiahs", "furniture"]
OrderStatus = Literal["new", "confirmed", "fulfilled", "cancelled"]


class Product(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    category: ProductCategory
    price: float
    currency: str | None = None
    image: str | None = None
    description: str = ""
    available: bool = True


class ProductCreate(BaseModel):
    id: str | None = None
    name: str = Field(min_length=1)
    category: ProductCategory
    price: float = Field(ge=0)
    currency: str | None = None
    image: str | None = None
    description: str = ""
    available: bool = True


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1)
    category: ProductCategory | None = None
    price: float | None = Field(default=None, ge=0)
    currency: str | None = None
    image: str | None = None
    description: str | None = None
    available: bool | None = None


class Poem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    date: str = Field(description="Displayed as the poem card title")
    title: str = ""
    body: str


class PoemCreate(BaseModel):
    id: str | None = None
    date: str = Field(min_length=1)
    title: str = ""
    body: str = Field(min_length=1)


class PoemUpdate(BaseModel):
    date: str | None = Field(default=None, min_length=1)
    title: str | None = None
    body: str | None = Field(default=None, min_length=1)


class OrderItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    product_id: str
    product_name: str
    price: float
    quantity: int = 1


class Order(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    created_at: datetime
    customer_name: str
    customer_email: str
    customer_phone: str = ""
    status: OrderStatus
    items: list[OrderItem]
    total: float
    notes: str = ""


class ErrorBody(BaseModel):
    detail: str
