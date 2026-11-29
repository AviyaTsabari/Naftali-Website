import copy
import re
import uuid

from sqlalchemy import select

from app.data import CATEGORIES, MOCK_POEMS, MOCK_PRODUCTS
from app.database import PoemRow, ProductRow, SessionLocal
from app.schemas import Poem, PoemCreate, PoemUpdate, Product, ProductCreate, ProductUpdate

_memory_products: list[Product] | None = None
_memory_poems: list[Poem] | None = None


def reset_memory_catalog() -> None:
    """Reset in-memory catalog to the seed mock data (used by tests)."""
    global _memory_products, _memory_poems
    _memory_products = [item.model_copy(deep=True) for item in MOCK_PRODUCTS]
    _memory_poems = [item.model_copy(deep=True) for item in MOCK_POEMS]


def list_products(category: str | None = None) -> list[Product]:
    if category is not None and category not in CATEGORIES:
        return []

    items = _load_products()
    if category:
        return [item for item in items if item.category == category]
    return items


def get_product(product_id: str) -> Product | None:
    for item in _load_products():
        if item.id == product_id:
            return item
    return None


def create_product(payload: ProductCreate) -> Product:
    product_id = (payload.id or "").strip() or _new_id("prod")
    if get_product(product_id) is not None:
        raise ValueError("Product id already exists")

    product = Product(
        id=product_id,
        name=payload.name.strip(),
        category=payload.category,
        price=payload.price,
        currency=payload.currency,
        image=payload.image,
        description=payload.description,
        available=payload.available,
    )

    if SessionLocal is None:
        products = _ensure_memory_products()
        products.append(product)
        return product.model_copy(deep=True)

    try:
        with SessionLocal() as session:
            session.add(
                ProductRow(
                    id=product.id,
                    name=product.name,
                    category=product.category,
                    price=product.price,
                    currency=product.currency,
                    image=product.image,
                    description=product.description,
                    available=product.available,
                )
            )
            session.commit()
            return product
    except Exception:
        products = _ensure_memory_products()
        products.append(product)
        return product.model_copy(deep=True)


def update_product(product_id: str, payload: ProductUpdate) -> Product | None:
    current = get_product(product_id)
    if current is None:
        return None

    data = current.model_dump()
    updates = payload.model_dump(exclude_unset=True)
    if "name" in updates and updates["name"] is not None:
        updates["name"] = updates["name"].strip()
    data.update(updates)
    updated = Product.model_validate(data)

    if SessionLocal is None:
        products = _ensure_memory_products()
        for index, item in enumerate(products):
            if item.id == product_id:
                products[index] = updated
                return updated.model_copy(deep=True)
        return None

    try:
        with SessionLocal() as session:
            row = session.get(ProductRow, product_id)
            if row is None:
                return None
            row.name = updated.name
            row.category = updated.category
            row.price = updated.price
            row.currency = updated.currency
            row.image = updated.image
            row.description = updated.description
            row.available = updated.available
            session.commit()
            return updated
    except Exception:
        products = _ensure_memory_products()
        for index, item in enumerate(products):
            if item.id == product_id:
                products[index] = updated
                return updated.model_copy(deep=True)
        return None


def delete_product(product_id: str) -> bool:
    if get_product(product_id) is None:
        return False

    if SessionLocal is None:
        products = _ensure_memory_products()
        before = len(products)
        products[:] = [item for item in products if item.id != product_id]
        return len(products) < before

    try:
        with SessionLocal() as session:
            row = session.get(ProductRow, product_id)
            if row is None:
                return False
            session.delete(row)
            session.commit()
            return True
    except Exception:
        products = _ensure_memory_products()
        before = len(products)
        products[:] = [item for item in products if item.id != product_id]
        return len(products) < before


def list_poems() -> list[Poem]:
    return _load_poems()


def get_poem(poem_id: str) -> Poem | None:
    for item in _load_poems():
        if item.id == poem_id:
            return item
    return None


def create_poem(payload: PoemCreate) -> Poem:
    poem_id = (payload.id or "").strip() or _new_id("poem")
    if get_poem(poem_id) is not None:
        raise ValueError("Poem id already exists")

    poem = Poem(
        id=poem_id,
        date=payload.date.strip(),
        title=payload.title.strip(),
        body=payload.body.strip(),
    )

    if SessionLocal is None:
        poems = _ensure_memory_poems()
        poems.append(poem)
        return poem.model_copy(deep=True)

    try:
        with SessionLocal() as session:
            session.add(
                PoemRow(id=poem.id, date=poem.date, title=poem.title, body=poem.body)
            )
            session.commit()
            return poem
    except Exception:
        poems = _ensure_memory_poems()
        poems.append(poem)
        return poem.model_copy(deep=True)


def update_poem(poem_id: str, payload: PoemUpdate) -> Poem | None:
    current = get_poem(poem_id)
    if current is None:
        return None

    data = current.model_dump()
    updates = payload.model_dump(exclude_unset=True)
    for key in ("date", "title", "body"):
        if key in updates and isinstance(updates[key], str):
            updates[key] = updates[key].strip()
    data.update(updates)
    updated = Poem.model_validate(data)

    if SessionLocal is None:
        poems = _ensure_memory_poems()
        for index, item in enumerate(poems):
            if item.id == poem_id:
                poems[index] = updated
                return updated.model_copy(deep=True)
        return None

    try:
        with SessionLocal() as session:
            row = session.get(PoemRow, poem_id)
            if row is None:
                return None
            row.date = updated.date
            row.title = updated.title
            row.body = updated.body
            session.commit()
            return updated
    except Exception:
        poems = _ensure_memory_poems()
        for index, item in enumerate(poems):
            if item.id == poem_id:
                poems[index] = updated
                return updated.model_copy(deep=True)
        return None


def delete_poem(poem_id: str) -> bool:
    if get_poem(poem_id) is None:
        return False

    if SessionLocal is None:
        poems = _ensure_memory_poems()
        before = len(poems)
        poems[:] = [item for item in poems if item.id != poem_id]
        return len(poems) < before

    try:
        with SessionLocal() as session:
            row = session.get(PoemRow, poem_id)
            if row is None:
                return False
            session.delete(row)
            session.commit()
            return True
    except Exception:
        poems = _ensure_memory_poems()
        before = len(poems)
        poems[:] = [item for item in poems if item.id != poem_id]
        return len(poems) < before


def _load_products() -> list[Product]:
    if SessionLocal is None:
        return copy.deepcopy(_ensure_memory_products())

    try:
        with SessionLocal() as session:
            rows = session.scalars(select(ProductRow)).all()
            return [Product.model_validate(row) for row in rows]
    except Exception:
        return copy.deepcopy(_ensure_memory_products())


def _load_poems() -> list[Poem]:
    if SessionLocal is None:
        return copy.deepcopy(_ensure_memory_poems())

    try:
        with SessionLocal() as session:
            rows = session.scalars(select(PoemRow)).all()
            return [Poem.model_validate(row) for row in rows]
    except Exception:
        return copy.deepcopy(_ensure_memory_poems())


def _ensure_memory_products() -> list[Product]:
    global _memory_products
    if _memory_products is None:
        _memory_products = [item.model_copy(deep=True) for item in MOCK_PRODUCTS]
    return _memory_products


def _ensure_memory_poems() -> list[Poem]:
    global _memory_poems
    if _memory_poems is None:
        _memory_poems = [item.model_copy(deep=True) for item in MOCK_POEMS]
    return _memory_poems


def _new_id(prefix: str) -> str:
    slug = uuid.uuid4().hex[:10]
    return f"{prefix}-{slug}"


def slugify_id(value: str, prefix: str) -> str:
    ascii_ready = re.sub(r"[^a-zA-Z0-9]+", "-", value).strip("-").lower()
    if not ascii_ready:
        return _new_id(prefix)
    return f"{prefix}-{ascii_ready[:40]}"
