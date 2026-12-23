import uuid
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from yokbisainggris_api.core.auth import get_current_session, require_csrf
from yokbisainggris_api.core.security import generate_opaque_token, hash_token
from yokbisainggris_api.db.dependencies import get_db
from yokbisainggris_api.models.invitation import (
    Invitation,
    InvitationRedemption,
)
from yokbisainggris_api.models.session import UserSession
from yokbisainggris_api.models.user import User
from yokbisainggris_api.schemas.invitation import (
    InvitationCreateRequest,
    InvitationCreateResponse,
    InvitationRedeemRequest,
    InvitationRedeemResponse,
    InvitationResponse,
    InvitationValidateRequest,
    InvitationValidateResponse,
)

router = APIRouter(prefix="/invitations", tags=["invitations"])


def _get_valid_invitation(
    db: Session,
    raw_token: str,
    email: str | None = None,
) -> Invitation | None:
    token_hash = hash_token(raw_token.strip())
    invitation = db.scalar(
        select(Invitation).where(Invitation.token_hash == token_hash)
    )
    if invitation is None:
        return None

    now = datetime.now(UTC)
    if invitation.revoked_at is not None or invitation.expires_at <= now:
        return None
    if invitation.use_count >= invitation.max_uses:
        return None

    if invitation.intended_email is not None and (
        email is None or email.strip().lower() != invitation.intended_email
    ):
        return None

    return invitation

@router.get("", response_model=list[InvitationResponse])
def list_my_invitations(
    session_bundle: Annotated[
        tuple[UserSession, User], Depends(get_current_session)
    ],
    db: Annotated[Session, Depends(get_db)],
) -> list[InvitationResponse]:
    _, user = session_bundle
    invitations = db.scalars(
        select(Invitation)
        .where(Invitation.created_by == user.id)
        .order_by(Invitation.created_at.desc())
    ).all()
    return [InvitationResponse.model_validate(inv) for inv in invitations]
@router.post(
    "",
    response_model=InvitationCreateResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_invitation(
    payload: InvitationCreateRequest,
    session_bundle: Annotated[tuple[UserSession, User], Depends(require_csrf)],
    db: Annotated[Session, Depends(get_db)],
) -> InvitationCreateResponse:
    _, user = session_bundle
    raw_token = generate_opaque_token()
    now = datetime.now(UTC)

    normalized_email = (
        payload.intended_email.strip().lower()
        if payload.intended_email is not None
        else None
    )

    invitation = Invitation(
        token_hash=hash_token(raw_token),
        created_by=user.id,
        intended_email=normalized_email,
        role_ceiling=payload.role_ceiling.strip(),
        expires_at=now + timedelta(hours=payload.expires_in_hours),
        max_uses=payload.max_uses,
    )
    db.add(invitation)
    db.commit()
    db.refresh(invitation)

    return InvitationCreateResponse(
        invitation=InvitationResponse.model_validate(invitation),
        token=raw_token,
    )


@router.post("/validate", response_model=InvitationValidateResponse)
def validate_invitation(
    payload: InvitationValidateRequest,
    db: Annotated[Session, Depends(get_db)],
) -> InvitationValidateResponse:
    invitation = _get_valid_invitation(db, payload.token, payload.email)
    if invitation is None:
        return InvitationValidateResponse(valid=False)

    return InvitationValidateResponse(
        valid=True,
        role_ceiling=invitation.role_ceiling,
        expires_at=invitation.expires_at,
        remaining_uses=invitation.max_uses - invitation.use_count,
    )


@router.post("/redeem", response_model=InvitationRedeemResponse)
def redeem_invitation(
    payload: InvitationRedeemRequest,
    session_bundle: Annotated[tuple[UserSession, User], Depends(require_csrf)],
    db: Annotated[Session, Depends(get_db)],
) -> InvitationRedeemResponse:
    _, user = session_bundle
    invitation = _get_valid_invitation(
        db, payload.token, user.email_normalized
    )
    if invitation is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid, expired, or ineligible invitation token.",
        )

    existing = db.get(InvitationRedemption, (invitation.id, user.id))
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Invitation already redeemed by this user.",
        )

    redemption = InvitationRedemption(
        invitation_id=invitation.id,
        user_id=user.id,
    )
    invitation.use_count += 1
    db.add(redemption)
    db.commit()
    db.refresh(redemption)

    return InvitationRedeemResponse(
        invitation_id=redemption.invitation_id,
        user_id=redemption.user_id,
        redeemed_at=redemption.redeemed_at,
    )


@router.post("/{invitation_id}/revoke", response_model=InvitationResponse)
def revoke_invitation(
    invitation_id: uuid.UUID,
    session_bundle: Annotated[tuple[UserSession, User], Depends(require_csrf)],
    db: Annotated[Session, Depends(get_db)],
) -> InvitationResponse:
    _, user = session_bundle
    invitation = db.get(Invitation, invitation_id)
    if invitation is None or invitation.created_by != user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invitation not found.",
        )

    if invitation.revoked_at is None:
        invitation.revoked_at = datetime.now(UTC)
        db.commit()
        db.refresh(invitation)

    return InvitationResponse.model_validate(invitation)