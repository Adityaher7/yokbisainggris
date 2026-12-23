from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from yokbisainggris_api.core.config import settings
from yokbisainggris_api.core.security import (
    generate_opaque_token,
    hash_token,
    verify_token_hash,
)
from yokbisainggris_api.db.dependencies import get_db
from yokbisainggris_api.models.session import UserSession
from yokbisainggris_api.models.user import User

SESSION_COOKIE_NAME = "ybi_session"
CSRF_HEADER_NAME = "X-CSRF-Token"
SESSION_TTL = timedelta(days=7)


def set_session_cookie(response: Response, raw_session_token: str) -> None:
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=raw_session_token,
        httponly=True,
        secure=settings.app_env == "production",
        samesite="lax",
        max_age=int(SESSION_TTL.total_seconds()),
        path="/",
    )


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        httponly=True,
        secure=settings.app_env == "production",
        samesite="lax",
        path="/",
    )


def create_user_session(db: Session, user: User) -> tuple[str, str]:
    raw_session_token = generate_opaque_token()
    raw_csrf_token = generate_opaque_token()
    now = datetime.now(UTC)

    user_session = UserSession(
        user_id=user.id,
        session_token_hash=hash_token(raw_session_token),
        csrf_token_hash=hash_token(raw_csrf_token),
        expires_at=now + SESSION_TTL,
    )
    db.add(user_session)
    db.commit()
    return raw_session_token, raw_csrf_token


def get_current_session(
    request: Request,
    db: Annotated[Session, Depends(get_db)],
) -> tuple[UserSession, User]:
    raw_token = request.cookies.get(SESSION_COOKIE_NAME)
    if not raw_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )

    token_hash = hash_token(raw_token)
    now = datetime.now(UTC)

    user_session = db.scalar(
        select(UserSession).where(
            UserSession.session_token_hash == token_hash,
            UserSession.revoked_at.is_(None),
            UserSession.expires_at > now,
        )
    )
    if user_session is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session.",
        )

    user = db.get(User, user_session.user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found.",
        )

    return user_session, user


def require_csrf(
    request: Request,
    session_bundle: Annotated[
        tuple[UserSession, User], Depends(get_current_session)
    ],
) -> tuple[UserSession, User]:
    user_session, user = session_bundle
    csrf_header = request.headers.get(CSRF_HEADER_NAME)
    if not csrf_header or not verify_token_hash(
        csrf_header,
        user_session.csrf_token_hash,
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid CSRF token.",
        )
    return user_session, user