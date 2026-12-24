import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class AiTutorSessionCreateRequest(BaseModel):
    title: str = Field(default="Practice Session", min_length=1, max_length=160)
    cefr_level: str = Field(default="A2", pattern="^(A1|A2|B1|B2|C1|C2)$")


class AiTutorMessageCreateRequest(BaseModel):
    content: str = Field(min_length=1, max_length=2000)


class AiTutorMessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    session_id: uuid.UUID
    role: str
    content: str
    created_at: datetime


class AiTutorSessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    cefr_level: str
    created_at: datetime


class AiTutorTurnResponse(BaseModel):
    user_message: AiTutorMessageResponse
    assistant_message: AiTutorMessageResponse
