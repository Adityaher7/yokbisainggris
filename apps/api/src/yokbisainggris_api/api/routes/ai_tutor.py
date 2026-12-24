import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from yokbisainggris_api.core.audit import record_audit_event
from yokbisainggris_api.core.auth import get_current_session, require_csrf
from yokbisainggris_api.core.rbac import ensure_owner_or_404
from yokbisainggris_api.db.dependencies import get_db
from yokbisainggris_api.models.ai_tutor import AiTutorMessage, AiTutorSession
from yokbisainggris_api.models.consent import ConsentRecord
from yokbisainggris_api.models.session import UserSession
from yokbisainggris_api.models.user import User
from yokbisainggris_api.schemas.ai_tutor import (
    AiTutorMessageCreateRequest,
    AiTutorMessageResponse,
    AiTutorSessionCreateRequest,
    AiTutorSessionResponse,
    AiTutorTurnResponse,
)

router = APIRouter(prefix="/ai-tutor", tags=["AI Tutor"])


def _require_ai_consent(db: Session, user_id: uuid.UUID) -> None:
    stmt = (
        select(ConsentRecord)
        .where(
            ConsentRecord.user_id == user_id,
            ConsentRecord.consent_type == "ai_processing",
        )
        .order_by(ConsentRecord.granted_at.desc())
        .limit(1)
    )
    latest = db.scalars(stmt).first()
    if latest is None or latest.status != "granted":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Active ai_processing consent is required to use AI Tutor.",
        )


def _generate_tutor_reply(user_text: str, cefr_level: str) -> str:
    cleaned = user_text.strip()
    return (
        f"[Tutor {cefr_level}] Good effort! You wrote: \"{cleaned}\". "
        "Try expanding your sentence with a reason (e.g. using 'because' or 'so that') "
        "to practice fluency."
    )


@router.get("/sessions", response_model=list[AiTutorSessionResponse])
def list_sessions(
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> list[AiTutorSession]:
    _, current_user = current_session
    stmt = (
        select(AiTutorSession)
        .where(AiTutorSession.user_id == current_user.id)
        .order_by(AiTutorSession.created_at.desc())
    )
    return list(db.scalars(stmt).all())


@router.post(
    "/sessions",
    response_model=AiTutorSessionResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_csrf)],
)
def create_session(
    payload: AiTutorSessionCreateRequest,
    request: Request,
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> AiTutorSession:
    _, current_user = current_session
    _require_ai_consent(db, current_user.id)

    tutor_session = AiTutorSession(
        user_id=current_user.id,
        title=payload.title.strip(),
        cefr_level=payload.cefr_level,
    )
    db.add(tutor_session)
    db.flush()

    record_audit_event(
        db,
        action="ai_tutor.session_created",
        actor_user_id=current_user.id,
        target_type="ai_tutor_session",
        target_id=str(tutor_session.id),
        request_id=getattr(request.state, "request_id", None),
        metadata={"cefr_level": tutor_session.cefr_level},
    )
    db.commit()
    db.refresh(tutor_session)
    return tutor_session


@router.get("/sessions/{session_id}/messages", response_model=list[AiTutorMessageResponse])
def list_messages(
    session_id: uuid.UUID,
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> list[AiTutorMessage]:
    _, current_user = current_session
    tutor_session = db.get(AiTutorSession, session_id)
    if tutor_session is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tutor session not found",
        )
    ensure_owner_or_404(tutor_session.user_id, current_user.id)

    stmt = (
        select(AiTutorMessage)
        .where(AiTutorMessage.session_id == tutor_session.id)
        .order_by(AiTutorMessage.created_at.asc())
    )
    return list(db.scalars(stmt).all())


@router.post(
    "/sessions/{session_id}/messages",
    response_model=AiTutorTurnResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_csrf)],
)
def send_message(
    session_id: uuid.UUID,
    payload: AiTutorMessageCreateRequest,
    request: Request,
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> AiTutorTurnResponse:
    _, current_user = current_session
    _require_ai_consent(db, current_user.id)

    tutor_session = db.get(AiTutorSession, session_id)
    if tutor_session is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tutor session not found",
        )
    ensure_owner_or_404(tutor_session.user_id, current_user.id)

    user_msg = AiTutorMessage(
        session_id=tutor_session.id,
        role="user",
        content=payload.content.strip(),
    )
    db.add(user_msg)
    db.flush()

    assistant_msg = AiTutorMessage(
        session_id=tutor_session.id,
        role="assistant",
        content=_generate_tutor_reply(user_msg.content, tutor_session.cefr_level),
    )
    db.add(assistant_msg)
    db.flush()

    record_audit_event(
        db,
        action="ai_tutor.turn_completed",
        actor_user_id=current_user.id,
        target_type="ai_tutor_session",
        target_id=str(tutor_session.id),
        request_id=getattr(request.state, "request_id", None),
        metadata={"cefr_level": tutor_session.cefr_level},
    )
    db.commit()
    db.refresh(user_msg)
    db.refresh(assistant_msg)

    return AiTutorTurnResponse(
        user_message=AiTutorMessageResponse.model_validate(user_msg),
        assistant_message=AiTutorMessageResponse.model_validate(assistant_msg),
    )
