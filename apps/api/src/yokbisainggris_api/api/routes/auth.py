import uuid
from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from yokbisainggris_api.core.auth import (
    clear_session_cookie,
    create_user_session,
    get_current_session,
    require_csrf,
    set_session_cookie,
)
from yokbisainggris_api.core.rate_limit import limit_auth_requests
from yokbisainggris_api.core.security import (
    hash_password,
    password_needs_rehash,
    verify_password,
)
from yokbisainggris_api.db.dependencies import get_db
from yokbisainggris_api.models.profile import Profile
from yokbisainggris_api.models.session import UserSession
from yokbisainggris_api.models.user import User
from yokbisainggris_api.schemas.auth import (
    AuthSessionResponse,
    AuthUserResponse,
    LoginRequest,
    RegisterRequest,
    SessionResponse,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/register",
    response_model=AuthSessionResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(limit_auth_requests)],
)
def register(
    payload: RegisterRequest,
    response: Response,
    db: Annotated[Session, Depends(get_db)],
) -> AuthSessionResponse:
    normalized_email = payload.email.strip().lower()

    existing_user = db.scalar(
        select(User).where(User.email_normalized == normalized_email)
    )
    if existing_user is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered.",
        )

    user = User(
        email_normalized=normalized_email,
        password_hash=hash_password(payload.password),
        status="pending",
    )
    db.add(user)
    db.flush()

    profile = Profile(
        user_id=user.id,
        display_name=payload.display_name.strip(),
    )
    db.add(profile)
    db.commit()
    db.refresh(user)

    raw_session_token, raw_csrf_token = create_user_session(db, user)
    set_session_cookie(response, raw_session_token)

    return AuthSessionResponse(
        user=AuthUserResponse.model_validate(user),
        csrf_token=raw_csrf_token,
    )


@router.post(
    "/login",
    response_model=AuthSessionResponse,
    dependencies=[Depends(limit_auth_requests)],
)
def login(
    payload: LoginRequest,
    response: Response,
    db: Annotated[Session, Depends(get_db)],
) -> AuthSessionResponse:
    normalized_email = payload.email.strip().lower()
    user = db.scalar(
        select(User).where(User.email_normalized == normalized_email)
    )

    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if password_needs_rehash(user.password_hash):
        user.password_hash = hash_password(payload.password)

    user.last_login_at = datetime.now(UTC)
    db.commit()
    db.refresh(user)

    raw_session_token, raw_csrf_token = create_user_session(db, user)
    set_session_cookie(response, raw_session_token)

    return AuthSessionResponse(
        user=AuthUserResponse.model_validate(user),
        csrf_token=raw_csrf_token,
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    response: Response,
    session_bundle: Annotated[tuple[UserSession, User], Depends(require_csrf)],
    db: Annotated[Session, Depends(get_db)],
) -> None:
    user_session, _ = session_bundle
    user_session.revoked_at = datetime.now(UTC)
    db.commit()
    clear_session_cookie(response)


@router.get("/me", response_model=AuthUserResponse)
def me(
    session_bundle: Annotated[
        tuple[UserSession, User], Depends(get_current_session)
    ],
) -> AuthUserResponse:
    _, user = session_bundle
    return AuthUserResponse.model_validate(user)


@router.get("/sessions", response_model=list[SessionResponse])
def list_active_sessions(
    session_bundle: Annotated[
        tuple[UserSession, User], Depends(get_current_session)
    ],
    db: Annotated[Session, Depends(get_db)],
) -> list[SessionResponse]:
    current_session, user = session_bundle
    now = datetime.now(UTC)

    sessions = db.scalars(
        select(UserSession)
        .where(
            UserSession.user_id == user.id,
            UserSession.revoked_at.is_(None),
            UserSession.expires_at > now,
        )
        .order_by(UserSession.last_seen_at.desc())
    ).all()

    return [
        SessionResponse(
            id=s.id,
            device_label=s.device_label,
            created_at=s.created_at,
            last_seen_at=s.last_seen_at,
            expires_at=s.expires_at,
            is_current=s.id == current_session.id,
        )
        for s in sessions
    ]


@router.delete(
    "/sessions/{session_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def revoke_session(
    session_id: uuid.UUID,
    session_bundle: Annotated[
        tuple[UserSession, User], Depends(require_csrf)
    ],
    db: Annotated[Session, Depends(get_db)],
) -> None:
    _, user = session_bundle
    target_session = db.get(UserSession, session_id)
    if target_session is None or target_session.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found.",
        )

    if target_session.revoked_at is None:
        target_session.revoked_at = datetime.now(UTC)
        db.commit()