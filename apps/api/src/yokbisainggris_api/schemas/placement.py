import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class PlacementSubmitRequest(BaseModel):
    score: int = Field(ge=0, le=100)
    total_questions: int = Field(ge=1, le=100)
    answers: dict[str, Any] | None = None


class PlacementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    score: int
    total_questions: int
    cefr_level: str
    answers: dict[str, Any] | None
    completed_at: datetime
