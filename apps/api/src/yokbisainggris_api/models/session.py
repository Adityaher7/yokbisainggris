import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Index, Text, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column

from yokbisainggris_api.db.base import Base


class UserSession(Base):
    __tablename__ = "sessions"

    __table_args__ = (
        Index(
            "ix_sessions_user_revoked_expires",
            "user_id",
            "revoked_at",
            "expires_at",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    session_token_hash: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        unique=True,
    )

    csrf_token_hash: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    last_seen_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    revoked_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    device_label: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    user_agent_hash: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    ip_prefix_hash: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )