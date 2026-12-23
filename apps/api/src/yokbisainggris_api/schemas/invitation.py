import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class InvitationCreateRequest(BaseModel):
    intended_email: EmailStr | None = None
    role_ceiling: str = Field(default="learner", min_length=1, max_length=32)
    expires_in_hours: int = Field(default=72, ge=1, le=720)
    max_uses: int = Field(default=1, ge=1, le=100)


class InvitationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    intended_email: str | None
    role_ceiling: str
    expires_at: datetime
    max_uses: int
    use_count: int
    revoked_at: datetime | None
    created_at: datetime


class InvitationCreateResponse(BaseModel):
    invitation: InvitationResponse
    token: str


class InvitationValidateRequest(BaseModel):
    token: str = Field(min_length=10, max_length=256)
    email: EmailStr | None = None


class InvitationValidateResponse(BaseModel):
    valid: bool
    role_ceiling: str | None = None
    expires_at: datetime | None = None
    remaining_uses: int | None = None


class InvitationRedeemRequest(BaseModel):
    token: str = Field(min_length=10, max_length=256)


class InvitationRedeemResponse(BaseModel):
    invitation_id: uuid.UUID
    user_id: uuid.UUID
    redeemed_at: datetime