import uuid
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from yokbisainggris_api.core.audit import record_audit_event
from yokbisainggris_api.core.auth import get_current_session, require_csrf
from yokbisainggris_api.core.rbac import ensure_owner_or_404
from yokbisainggris_api.db.dependencies import get_db
from yokbisainggris_api.models.session import UserSession
from yokbisainggris_api.models.srs import SrsCard
from yokbisainggris_api.models.user import User
from yokbisainggris_api.schemas.srs import (
    SrsCardCreateRequest,
    SrsCardResponse,
    SrsReviewRequest,
)

router = APIRouter(prefix="/srs", tags=["SRS"])


def _apply_sm2(card: SrsCard, quality: int, now: datetime) -> None:
    if quality < 3:
        card.repetitions = 0
        card.interval_days = 1
    else:
        if card.repetitions == 0:
            card.interval_days = 1
        elif card.repetitions == 1:
            card.interval_days = 6
        else:
            card.interval_days = max(1, round(card.interval_days * card.ease_factor))
        card.repetitions += 1

    new_ef = card.ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    card.ease_factor = max(1.3, round(new_ef, 2))
    card.last_reviewed_at = now
    card.due_at = now + timedelta(days=card.interval_days)


@router.get("/cards", response_model=list[SrsCardResponse])
def list_cards(
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
    due_only: bool = Query(default=False),
) -> list[SrsCard]:
    _, current_user = current_session
    stmt = select(SrsCard).where(SrsCard.user_id == current_user.id)
    if due_only:
        stmt = stmt.where(SrsCard.due_at <= datetime.now(UTC))
    stmt = stmt.order_by(SrsCard.due_at.asc())
    return list(db.scalars(stmt).all())


@router.post(
    "/cards",
    response_model=SrsCardResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_csrf)],
)
def create_card(
    payload: SrsCardCreateRequest,
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> SrsCard:
    _, current_user = current_session
    card = SrsCard(
        user_id=current_user.id,
        front_text=payload.front_text.strip(),
        back_text=payload.back_text.strip(),
        context_note=payload.context_note.strip() if payload.context_note else None,
    )
    db.add(card)
    db.commit()
    db.refresh(card)
    return card


@router.post(
    "/cards/{card_id}/review",
    response_model=SrsCardResponse,
    dependencies=[Depends(require_csrf)],
)
def review_card(
    card_id: uuid.UUID,
    payload: SrsReviewRequest,
    request: Request,
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> SrsCard:
    _, current_user = current_session
    card = db.get(SrsCard, card_id)
    if card is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="SRS card not found",
        )
    ensure_owner_or_404(card.user_id, current_user.id)

    now = datetime.now(UTC)
    _apply_sm2(card, payload.quality, now)
    record_audit_event(
        db,
        action="srs.card_reviewed",
        actor_user_id=current_user.id,
        target_type="srs_card",
        target_id=str(card.id),
        request_id=getattr(request.state, "request_id", None),
        metadata={
            "quality": payload.quality,
            "interval_days": card.interval_days,
            "repetitions": card.repetitions,
        },
    )
    db.commit()
    db.refresh(card)
    return card
