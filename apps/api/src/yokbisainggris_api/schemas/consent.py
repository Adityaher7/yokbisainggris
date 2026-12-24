import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ConsentGrantRequest(BaseModel):
    consent_type: str = Field(min_length=2, max_length=64)
    policy_version: str = Field(min_length=1, max_length=32)
    source: str | None = Field(default=None, max_length=64)
    reason: str | None = Field(default=None, max_length=500)


class ConsentRevokeRequest(BaseModel):
    reason: str | None = Field(default=None, max_length=500)


class ConsentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    consent_type: str
    policy_version: str
    status: str
    source: str | None
    reason: str | None
    granted_at: datetime
    revoked_at: datetime | None
