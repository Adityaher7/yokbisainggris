import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

ProfileVisibility = Literal["private", "friends", "discoverable"]


class ProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: uuid.UUID
    display_name: str
    avatar_asset_id: uuid.UUID | None
    timezone: str
    native_mode_enabled: bool
    profile_visibility: ProfileVisibility
    presence_enabled: bool
    leaderboard_opt_in: bool
    created_at: datetime
    updated_at: datetime
    version: int


class ProfileUpdateRequest(BaseModel):
    display_name: str | None = Field(default=None, min_length=2, max_length=80)
    timezone: str | None = Field(default=None, min_length=1, max_length=64)
    native_mode_enabled: bool | None = None
    profile_visibility: ProfileVisibility | None = None
    presence_enabled: bool | None = None
    leaderboard_opt_in: bool | None = None