import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class SrsCardCreateRequest(BaseModel):
    front_text: str = Field(min_length=1, max_length=255)
    back_text: str = Field(min_length=1, max_length=2000)
    context_note: str | None = Field(default=None, max_length=1000)


class SrsReviewRequest(BaseModel):
    quality: int = Field(ge=1, le=5)


class SrsCardResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    front_text: str
    back_text: str
    context_note: str | None
    interval_days: int
    ease_factor: float
    repetitions: int
    due_at: datetime
    last_reviewed_at: datetime | None
    created_at: datetime
