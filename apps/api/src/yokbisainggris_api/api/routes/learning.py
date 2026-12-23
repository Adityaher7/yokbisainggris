import uuid
from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from yokbisainggris_api.core.auth import get_current_session, require_csrf
from yokbisainggris_api.db.dependencies import get_db
from yokbisainggris_api.models.learning import Course, Lesson, LessonProgress
from yokbisainggris_api.models.profile import Profile
from yokbisainggris_api.models.session import UserSession
from yokbisainggris_api.models.user import User
from yokbisainggris_api.schemas.learning import (
    CompleteLessonRequest,
    CourseCreateRequest,
    CourseResponse,
    LeaderboardEntryResponse,
    LessonCreateRequest,
    LessonProgressResponse,
    LessonResponse,
    ProgressSummaryResponse,
)

router = APIRouter(prefix="/learning", tags=["learning"])


@router.get("/courses", response_model=list[CourseResponse])
def list_courses(
    db: Annotated[Session, Depends(get_db)],
) -> list[CourseResponse]:
    courses = db.scalars(
        select(Course)
        .where(Course.is_published.is_(True))
        .order_by(Course.sort_order.asc(), Course.created_at.asc())
    ).all()
    return [CourseResponse.model_validate(c) for c in courses]


@router.post(
    "/courses",
    response_model=CourseResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_course(
    payload: CourseCreateRequest,
    _session_bundle: Annotated[
        tuple[UserSession, User], Depends(require_csrf)
    ],
    db: Annotated[Session, Depends(get_db)],
) -> CourseResponse:
    slug = payload.slug.strip().lower()
    if db.scalar(select(Course).where(Course.slug == slug)) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Course slug already exists.",
        )

    course = Course(
        slug=slug,
        title=payload.title.strip(),
        description=payload.description.strip()
        if payload.description
        else None,
        level=payload.level.strip().lower(),
        sort_order=payload.sort_order,
    )
    db.add(course)
    db.commit()
    db.refresh(course)
    return CourseResponse.model_validate(course)


@router.get(
    "/courses/{course_id}/lessons",
    response_model=list[LessonResponse],
)
def list_lessons(
    course_id: uuid.UUID,
    db: Annotated[Session, Depends(get_db)],
) -> list[LessonResponse]:
    if db.get(Course, course_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found.",
        )

    lessons = db.scalars(
        select(Lesson)
        .where(Lesson.course_id == course_id)
        .order_by(Lesson.sort_order.asc(), Lesson.created_at.asc())
    ).all()
    return [LessonResponse.model_validate(lesson) for lesson in lessons]


@router.post(
    "/courses/{course_id}/lessons",
    response_model=LessonResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_lesson(
    course_id: uuid.UUID,
    payload: LessonCreateRequest,
    _session_bundle: Annotated[
        tuple[UserSession, User], Depends(require_csrf)
    ],
    db: Annotated[Session, Depends(get_db)],
) -> LessonResponse:
    if db.get(Course, course_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found.",
        )

    slug = payload.slug.strip().lower()
    if db.scalar(select(Lesson).where(Lesson.slug == slug)) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Lesson slug already exists.",
        )

    lesson = Lesson(
        course_id=course_id,
        slug=slug,
        title=payload.title.strip(),
        content=payload.content,
        xp_reward=payload.xp_reward,
        sort_order=payload.sort_order,
    )
    db.add(lesson)
    db.commit()
    db.refresh(lesson)
    return LessonResponse.model_validate(lesson)


@router.post(
    "/lessons/{lesson_id}/complete",
    response_model=LessonProgressResponse,
)
def complete_lesson(
    lesson_id: uuid.UUID,
    payload: CompleteLessonRequest,
    session_bundle: Annotated[
        tuple[UserSession, User], Depends(require_csrf)
    ],
    db: Annotated[Session, Depends(get_db)],
) -> LessonProgressResponse:
    _, user = session_bundle
    lesson = db.get(Lesson, lesson_id)
    if lesson is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found.",
        )

    progress = db.get(LessonProgress, (user.id, lesson.id))
    if progress is None:
        progress = LessonProgress(
            user_id=user.id,
            lesson_id=lesson.id,
            score=payload.score,
            xp_earned=lesson.xp_reward,
            completed_at=datetime.now(UTC),
        )
        db.add(progress)
    else:
        progress.score = max(progress.score, payload.score)
        progress.completed_at = datetime.now(UTC)

    db.commit()
    db.refresh(progress)
    return LessonProgressResponse.model_validate(progress)


@router.get("/progress/summary", response_model=ProgressSummaryResponse)
def get_progress_summary(
    session_bundle: Annotated[
        tuple[UserSession, User], Depends(get_current_session)
    ],
    db: Annotated[Session, Depends(get_db)],
) -> ProgressSummaryResponse:
    _, user = session_bundle
    row = db.execute(
        select(
            func.count(LessonProgress.lesson_id),
            func.coalesce(func.sum(LessonProgress.xp_earned), 0),
        ).where(LessonProgress.user_id == user.id)
    ).one()

    return ProgressSummaryResponse(
        completed_lessons=int(row[0]),
        total_xp=int(row[1]),
    )


@router.get("/leaderboard", response_model=list[LeaderboardEntryResponse])
def get_leaderboard(
    db: Annotated[Session, Depends(get_db)],
    limit: Annotated[int, Query(ge=1, le=50)] = 20,
) -> list[LeaderboardEntryResponse]:
    total_xp = func.coalesce(func.sum(LessonProgress.xp_earned), 0).label(
        "total_xp"
    )
    completed_lessons = func.count(LessonProgress.lesson_id).label(
        "completed_lessons"
    )

    rows = db.execute(
        select(
            Profile.user_id,
            Profile.display_name,
            total_xp,
            completed_lessons,
        )
        .join(LessonProgress, LessonProgress.user_id == Profile.user_id)
        .where(Profile.leaderboard_opt_in.is_(True))
        .group_by(Profile.user_id, Profile.display_name)
        .order_by(total_xp.desc(), completed_lessons.desc())
        .limit(limit)
    ).all()

    return [
        LeaderboardEntryResponse(
            rank=index,
            user_id=row.user_id,
            display_name=row.display_name,
            total_xp=int(row.total_xp),
            completed_lessons=int(row.completed_lessons),
        )
        for index, row in enumerate(rows, start=1)
    ]