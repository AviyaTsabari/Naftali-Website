from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import AdminIdentity, require_admin
from app.schemas import Poem, PoemCreate, PoemUpdate
from app.services import catalog

router = APIRouter(prefix="/poems", tags=["poems"])


@router.get("", response_model=list[Poem])
def read_poems() -> list[Poem]:
    return catalog.list_poems()


@router.get("/{poem_id}", response_model=Poem)
def read_poem(poem_id: str) -> Poem:
    poem = catalog.get_poem(poem_id)
    if poem is None:
        raise HTTPException(status_code=404, detail="Poem not found")
    return poem


@router.post("", response_model=Poem, status_code=status.HTTP_201_CREATED)
def create_poem(
    payload: PoemCreate,
    _admin: Annotated[AdminIdentity, Depends(require_admin)],
) -> Poem:
    try:
        return catalog.create_poem(payload)
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@router.put("/{poem_id}", response_model=Poem)
def update_poem(
    poem_id: str,
    payload: PoemUpdate,
    _admin: Annotated[AdminIdentity, Depends(require_admin)],
) -> Poem:
    poem = catalog.update_poem(poem_id, payload)
    if poem is None:
        raise HTTPException(status_code=404, detail="Poem not found")
    return poem


@router.delete("/{poem_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_poem(
    poem_id: str,
    _admin: Annotated[AdminIdentity, Depends(require_admin)],
) -> None:
    if not catalog.delete_poem(poem_id):
        raise HTTPException(status_code=404, detail="Poem not found")
