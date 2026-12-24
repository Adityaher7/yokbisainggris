import uuid

from fastapi.testclient import TestClient

from yokbisainggris_api.core.auth import CSRF_HEADER_NAME
from yokbisainggris_api.main import app


def _register_and_get_csrf(client: TestClient) -> str:
    email = f"srs-{uuid.uuid4().hex[:8]}@example.com"
    res = client.post(
        "/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "display_name": "SRS Tester",
        },
    )
    assert res.status_code == 201, res.text
    return res.json()["csrf_token"]


def test_srs_create_list_and_review() -> None:
    client = TestClient(app)
    csrf = _register_and_get_csrf(client)

    create_res = client.post(
        "/srs/cards",
        headers={CSRF_HEADER_NAME: csrf},
        json={
            "front_text": "Break a leg",
            "back_text": "Good luck!",
            "context_note": "Idiom used before a performance.",
        },
    )
    assert create_res.status_code == 201, create_res.text
    card = create_res.json()
    assert card["repetitions"] == 0
    assert card["interval_days"] == 0

    due_res = client.get("/srs/cards?due_only=true")
    assert due_res.status_code == 200
    assert any(c["id"] == card["id"] for c in due_res.json())

    review_res = client.post(
        f"/srs/cards/{card['id']}/review",
        headers={CSRF_HEADER_NAME: csrf},
        json={"quality": 5},
    )
    assert review_res.status_code == 200, review_res.text
    reviewed = review_res.json()
    assert reviewed["repetitions"] == 1
    assert reviewed["interval_days"] == 1
    assert reviewed["last_reviewed_at"] is not None


def test_srs_requires_authentication() -> None:
    client = TestClient(app)
    res = client.get("/srs/cards")
    assert res.status_code == 401
