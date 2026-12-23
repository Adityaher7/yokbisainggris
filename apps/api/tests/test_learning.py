import uuid

from fastapi.testclient import TestClient

from yokbisainggris_api.core.auth import CSRF_HEADER_NAME
from yokbisainggris_api.main import app


def test_learning_course_lesson_and_progress_flow() -> None:
    client = TestClient(app)
    email = f"learner_{uuid.uuid4().hex[:8]}@example.com"
    password = "StrongPassword123!"
    suffix = uuid.uuid4().hex[:6]

    # 1. Register user
    res_reg = client.post(
        "/auth/register",
        json={"email": email, "password": password, "display_name": "Learner"},
    )
    assert res_reg.status_code == 201
    user_id = res_reg.json()["user"]["id"]
    csrf = res_reg.json()["csrf_token"]

    # 2. Buat course baru
    res_course = client.post(
        "/learning/courses",
        headers={CSRF_HEADER_NAME: csrf},
        json={
            "slug": f"english-a1-{suffix}",
            "title": "English Foundation A1",
            "description": "Dasar percakapan sehari-hari",
            "level": "beginner",
            "sort_order": 1,
        },
    )
    assert res_course.status_code == 201
    course_id = res_course.json()["id"]

    # 3. List courses -> harus memuat course yang baru dibuat
    res_courses = client.get("/learning/courses")
    assert res_courses.status_code == 200
    assert any(c["id"] == course_id for c in res_courses.json())

    # 4. Tambahkan lesson ke course
    res_lesson = client.post(
        f"/learning/courses/{course_id}/lessons",
        headers={CSRF_HEADER_NAME: csrf},
        json={
            "slug": f"greetings-{suffix}",
            "title": "Greetings & Introductions",
            "content": "Hello! Nice to meet you.",
            "xp_reward": 25,
            "sort_order": 1,
        },
    )
    assert res_lesson.status_code == 201
    lesson_id = res_lesson.json()["id"]

    # 5. List lessons di dalam course
    res_lessons = client.get(f"/learning/courses/{course_id}/lessons")
    assert res_lessons.status_code == 200
    assert len(res_lessons.json()) == 1
    assert res_lessons.json()[0]["id"] == lesson_id

    # 6. Selesaikan lesson (score 85)
    res_complete = client.post(
        f"/learning/lessons/{lesson_id}/complete",
        headers={CSRF_HEADER_NAME: csrf},
        json={"score": 85},
    )
    assert res_complete.status_code == 200
    assert res_complete.json()["xp_earned"] == 25
    assert res_complete.json()["score"] == 85

    # 7. Ulangi lesson dengan skor lebih tinggi (95) -> XP tidak dobel
    res_retry = client.post(
        f"/learning/lessons/{lesson_id}/complete",
        headers={CSRF_HEADER_NAME: csrf},
        json={"score": 95},
    )
    assert res_retry.status_code == 200
    assert res_retry.json()["score"] == 95
    assert res_retry.json()["xp_earned"] == 25

    # 8. Cek ringkasan progres
    res_summary = client.get("/learning/progress/summary")
    assert res_summary.status_code == 200
    summary = res_summary.json()
    assert summary["completed_lessons"] == 1
    assert summary["total_xp"] == 25

    # 9. Sebelum opt-in -> user belum muncul di leaderboard
    res_lb_before = client.get("/learning/leaderboard?limit=10")
    assert res_lb_before.status_code == 200
    assert all(entry["user_id"] != user_id for entry in res_lb_before.json())

    # 10. Aktifkan leaderboard_opt_in di profile
    res_opt_in = client.patch(
        "/profile",
        headers={CSRF_HEADER_NAME: csrf},
        json={"leaderboard_opt_in": True},
    )
    assert res_opt_in.status_code == 200

    # 11. Cek leaderboard -> sekarang user muncul dengan 25 XP
    res_lb = client.get("/learning/leaderboard?limit=10")
    assert res_lb.status_code == 200
    assert any(
        entry["user_id"] == user_id and entry["total_xp"] == 25
        for entry in res_lb.json()
    )