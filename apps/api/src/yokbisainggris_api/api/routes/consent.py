import uuid
from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from yokbisainggris_api.core.audit import record_audit_event
from yokbisainggris_api.core.auth import get_current_session, require_csrf
from yokbisainggris_api.core.rbac import ensure_owner_or_404
from yokbisainggris_api.db.dependencies import get_db
from yokbisainggris_api.models.consent import ConsentRecord
from yokbisainggris_api.models.session import UserSession
from yokbisainggris_api.models.user import User
from yokbisainggris_api.schemas.consent import (
    ConsentGrantRequest,
    ConsentResponse,
    ConsentRevokeRequest,
)

router = APIRouter(prefix="/consents", tags=["Consents"])


@router.get("", response_model=list[ConsentResponse])
def list_my_consents(
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> list[ConsentRecord]:
    _, current_user = current_session
    stmt = (
        select(ConsentRecord)
        .where(ConsentRecord.user_id == current_user.id)
        .order_by(ConsentRecord.granted_at.desc())
    )
    return list(db.scalars(stmt).all())


@router.post(
    "",
    response_model=ConsentResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_csrf)],
)
def grant_consent(
    payload: ConsentGrantRequest,
    request: Request,
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> ConsentRecord:
    _, current_user = current_session
    record = ConsentRecord(
        user_id=current_user.id,
        consent_type=payload.consent_type.strip(),
        policy_version=payload.policy_version.strip(),
        status="granted",
        source=payload.source.strip() if payload.source else None,
        reason=payload.reason.strip() if payload.reason else None,
    )
    db.add(record)
    db.flush()

    record_audit_event(
        db,
        action="consent.granted",
        actor_user_id=current_user.id,
        target_type="consent_record",
        target_id=str(record.id),
        reason=record.reason,
        request_id=getattr(request.state, "request_id", None),
        metadata={
            "consent_type": record.consent_type,
            "policy_version": record.policy_version,
            "source": record.source,
        },
    )
    db.commit()
    db.refresh(record)
    return record


@router.post(
    "/{consent_id}/revoke",
    response_model=ConsentResponse,
    dependencies=[Depends(require_csrf)],
)
def revoke_consent(
    consent_id: uuid.UUID,
    payload: ConsentRevokeRequest,
    request: Request,
    current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> ConsentRecord:
    _, current_user = current_session
    record = db.get(ConsentRecord, consent_id)
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Consent record not found",
        )
    ensure_owner_or_404(record.user_id, current_user.id)

    if record.status != "revoked":
        record.status = "revoked"
        record.revoked_at = datetime.now(UTC)
        if payload.reason:
            record.reason = payload.reason.strip()

        record_audit_event(
            db,
            action="consent.revoked",
            actor_user_id=current_user.id,
            target_type="consent_record",
            target_id=str(record.id),
            reason=record.reason,
            request_id=getattr(request.state, "request_id", None),
            metadata={
                "consent_type": record.consent_type,
                "policy_version": record.policy_version,
            },
        )
        db.commit()
        db.refresh(record)

    return record
