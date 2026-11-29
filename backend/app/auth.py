import os
import secrets
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Annotated

import jwt
from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

# Temporary single-admin credentials (override with env when ready).
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "Naftali").strip() or "Naftali"
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "0000").strip() or "0000"
ADMIN_TOKEN_SECRET = (
    os.getenv("ADMIN_TOKEN_SECRET", "naftali-dev-admin-token-secret").strip()
    or "naftali-dev-admin-token-secret"
)
TOKEN_ALGORITHM = "HS256"
TOKEN_TTL_HOURS = 12

_bearer = HTTPBearer(auto_error=False)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class AdminIdentity(BaseModel):
    username: str


class LoginRequest(BaseModel):
    username: str
    password: str


def admin_configured() -> bool:
    return bool(ADMIN_USERNAME and ADMIN_PASSWORD and ADMIN_TOKEN_SECRET)


def _secure_equal(left: str, right: str) -> bool:
    """Length-safe compare so mismatched usernames do not raise."""
    left_bytes = left.encode("utf-8")
    right_bytes = right.encode("utf-8")
    if len(left_bytes) != len(right_bytes):
        secrets.compare_digest(left_bytes, left_bytes)
        return False
    return secrets.compare_digest(left_bytes, right_bytes)


def authenticate_admin(username: str, password: str) -> TokenResponse:
    if not admin_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Administrator login is not configured",
        )

    username_ok = _secure_equal(username, ADMIN_USERNAME)
    password_ok = _secure_equal(password, ADMIN_PASSWORD)
    if not (username_ok and password_ok):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )

    expires = datetime.now(timezone.utc) + timedelta(hours=TOKEN_TTL_HOURS)
    token = jwt.encode(
        {"sub": ADMIN_USERNAME, "exp": expires, "role": "admin"},
        ADMIN_TOKEN_SECRET,
        algorithm=TOKEN_ALGORITHM,
    )
    return TokenResponse(access_token=token)


def require_admin(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> AdminIdentity:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not ADMIN_TOKEN_SECRET:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Administrator login is not configured",
        )

    try:
        payload = jwt.decode(
            credentials.credentials,
            ADMIN_TOKEN_SECRET,
            algorithms=[TOKEN_ALGORITHM],
        )
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    username = payload.get("sub")
    if not isinstance(username, str) or username != ADMIN_USERNAME:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return AdminIdentity(username=username)
