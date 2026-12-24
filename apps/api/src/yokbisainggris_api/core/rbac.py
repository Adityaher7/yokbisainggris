import uuid
from collections.abc import Callable
from typing import Annotated

from fastapi import Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from yokbisainggris_api.core.auth import get_current_session
from yokbisainggris_api.db.dependencies import get_db
from yokbisainggris_api.models.rbac import Permission, RolePermission, UserRole
from yokbisainggris_api.models.session import UserSession
from yokbisainggris_api.models.user import User


def get_user_permissions(db: Session, user_id: uuid.UUID) -> set[str]:
    stmt = (
        select(Permission.key)
        .join(RolePermission, RolePermission.permission_id == Permission.id)
        .join(UserRole, UserRole.role_id == RolePermission.role_id)
        .where(UserRole.user_id == user_id, UserRole.revoked_at.is_(None))
    )
    return set(db.scalars(stmt).all())


def require_permission(permission_key: str) -> Callable[..., User]:
    def dependency(
        current_session: Annotated[tuple[UserSession, User], Depends(get_current_session)],
        db: Annotated[Session, Depends(get_db)],
    ) -> User:
        _, current_user = current_session
        permissions = get_user_permissions(db, current_user.id)
        if permission_key not in permissions:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Forbidden",
            )
        return current_user

    return dependency


def ensure_owner_or_404(owner_user_id: uuid.UUID, actor_user_id: uuid.UUID) -> None:
    if owner_user_id != actor_user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resource not found",
        )
