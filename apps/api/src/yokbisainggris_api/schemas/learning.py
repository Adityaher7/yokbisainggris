import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class CourseCreateRequest(BaseModel):
    slug: str = Field(min_length=2, max_length=80)
    title: str = Field(min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=500)
    level: str = Field(default="beginner", max_length=40)
    sort_order: int = Field(default=0, ge=0)


class CourseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    slug: str
    title: str
    description: str | None
    level: str
    is_published: bool
    sort_order: int
    created_at: datetime


class LessonCreateRequest(BaseModel):
    slug: str = Field(min_length=2, max_length=80)
    title: str = Field(min_length=2, max_length=120)
    content: str = Field(min_length=1)
    xp_reward: int = Field(default=10, ge=0, le=1000)
    sort_order: int = Field(default=0, ge=0)


class LessonResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    course_id: uuid.UUID
    slug: str
    title: str
    content: str
    xp_reward: int
    sort_order: int
    created_at: datetime


class CompleteLessonRequest(BaseModel):
    score: int = Field(default=100, ge=0, le=100)


class LessonProgressResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: uuid.UUID
    lesson_id: uuid.UUID
    score: int
    xp_earned: int
    completed_at: datetime


class ProgressSummaryResponse(BaseModel):
    completed_lessons: int
    total_xp: int


class LeaderboardEntryResponse(BaseModel):
    rank: int
    user_id: uuid.UUID
    display_name: str
    total_xp: int
    completed_lessons: int