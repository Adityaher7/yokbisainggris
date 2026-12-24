from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from yokbisainggris_api.core.auth import get_current_session, require_csrf
from yokbisainggris_api.db.dependencies import get_db
from yokbisainggris_api.models.profile import Profile
from yokbisainggris_api.models.session import UserSession
from yokbisainggris_api.models.user import User
from yokbisainggris_api.schemas.profile import (
    ProfileResponse,
    ProfileUpdateRequest,
)

router = APIRouter(prefix="/profile", tags=["profile"])

NON_NULLABLE_PROFILE_FIELDS = (
    "display_name",
    "timezone",
    "native_mode_enabled",
    "profile_visibility",
    "presence_enabled",
    "leaderboard_opt_in",
)


@router.get("", response_model=ProfileResponse)
def get_my_profile(
    session_bundle: Annotated[
        tuple[UserSession, User], Depends(get_current_session)
    ],
    db: Annotated[Session, Depends(get_db)],
) -> ProfileResponse:
    _, user = session_bundle
    profile = db.get(Profile, user.id)
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found.",
        )
    return ProfileResponse.model_validate(profile)


@router.patch("", response_model=ProfileResponse)
def update_my_profile(
    payload: ProfileUpdateRequest,
    session_bundle: Annotated[tuple[UserSession, User], Depends(require_csrf)],
    db: Annotated[Session, Depends(get_db)],
) -> ProfileResponse:
    _, user = session_bundle
    profile = db.get(Profile, user.id)
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found.",
        )

    updates = payload.model_dump(exclude_unset=True)
    for field in NON_NULLABLE_PROFILE_FIELDS:
        if field in updates and updates[field] is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Field '{field}' cannot be null.",
            )

    if "display_name" in updates:
        updates["display_name"] = updates["display_name"].strip()
    if "timezone" in updates:
        updates["timezone"] = updates["timezone"].strip()

    for field, value in updates.items():
        setattr(profile, field, value)

    if updates:
        profile.version += 1
        db.commit()
        db.refresh(profile)

    return ProfileResponse.model_validate(profile)
