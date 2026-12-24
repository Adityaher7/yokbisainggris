import uuid
from typing import Any

from sqlalchemy.orm import Session

from yokbisainggris_api.models.audit import AuditEvent

_REDACTED_KEYS = {
    "password",
    "password_hash",
    "token",
    "session_token",
    "csrf_token",
    "secret",
    "authorization",
    "cookie",
}


def redact_metadata(metadata: dict[str, Any] | None) -> dict[str, Any] | None:
    if metadata is None:
        return None
    sanitized: dict[str, Any] = {}
    for key, value in metadata.items():
        if key.lower() in _REDACTED_KEYS:
            sanitized[key] = "[REDACTED]"
        else:
            sanitized[key] = value
    return sanitized


def record_audit_event(
    db: Session,
    *,
    action: str,
    actor_user_id: uuid.UUID | None = None,
    target_type: str | None = None,
    target_id: str | None = None,
    reason: str | None = None,
    request_id: str | None = None,
    metadata: dict[str, Any] | None = None,
) -> AuditEvent:
    event = AuditEvent(
        actor_user_id=actor_user_id,
        action=action,
        target_type=target_type,
        target_id=target_id,
        reason=reason,
        request_id=request_id,
        metadata_redacted=redact_metadata(metadata),
    )
    db.add(event)
    db.flush()
    return event
