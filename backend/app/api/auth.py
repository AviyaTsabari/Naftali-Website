from typing import Annotated

from fastapi import APIRouter, Depends

from app.auth import (
    AdminIdentity,
    LoginRequest,
    TokenResponse,
    authenticate_admin,
    require_admin,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest) -> TokenResponse:
    return authenticate_admin(payload.username, payload.password)


@router.get("/me", response_model=AdminIdentity)
def me(admin: Annotated[AdminIdentity, Depends(require_admin)]) -> AdminIdentity:
    return admin
