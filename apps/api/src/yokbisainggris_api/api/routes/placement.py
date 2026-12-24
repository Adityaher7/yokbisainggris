from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from yokbisainggris_api.core.audit import record_audit_event
from yokbisainggris_api.core.auth import get_current_session, require_csrf
from yokbisainggris_api.db.dependencies import get_db
from yokbisainggris_api.models.placement import PlacementAttempt
from yokbisainggris_api.models.session import UserSession
from yokbisainggris_api.models.user import User
from yokbisainggris_api.schemas.placement import (
    PlacementResponse,
    PlacementSubmitRequest,
)

router = APIRouter(prefix="/placement", tags=["Placement"])


def _determine_cefr_level(score: int, total_questions: int) -> str:
    ratio = score / total_questions
    if ratio >= 0.90:
        return "C2"
    if ratio >= 0.78:
        return "C1"
    if ratio >= 0.64:
        return "B2"
    if ratio >= 0.48:
        return "B1"
    if ratio >= 0.30:
        return "A2"
    return "A1"


@router.get("/history", response_model=list[PlacementResponse])
def list_placement_history(
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> list[PlacementAttempt]:
    _, current_user = current_session
    stmt = (
        select(PlacementAttempt)
        .where(PlacementAttempt.user_id == current_user.id)
        .order_by(PlacementAttempt.completed_at.desc())
    )
    return list(db.scalars(stmt).all())


@router.post(
    "/submit",
    response_model=PlacementResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_csrf)],
)
def submit_placement(
    payload: PlacementSubmitRequest,
    request: Request,
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> PlacementAttempt:
    if payload.score > payload.total_questions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="score cannot exceed total_questions",
        )

    _, current_user = current_session
    cefr_level = _determine_cefr_level(payload.score, payload.total_questions)
    attempt = PlacementAttempt(
        user_id=current_user.id,
        score=payload.score,
        total_questions=payload.total_questions,
        cefr_level=cefr_level,
        answers=payload.answers,
    )
    db.add(attempt)
    db.flush()

    record_audit_event(
        db,
        action="placement.submitted",
        actor_user_id=current_user.id,
        target_type="placement_attempt",
        target_id=str(attempt.id),
        request_id=getattr(request.state, "request_id", None),
        metadata={
            "score": attempt.score,
            "total_questions": attempt.total_questions,
            "cefr_level": attempt.cefr_level,
        },
    )
    db.commit()
    db.refresh(attempt)
    return attempt
