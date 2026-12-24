import uuid

from fastapi.testclient import TestClient

from yokbisainggris_api.core.auth import CSRF_HEADER_NAME
from yokbisainggris_api.main import app


def _register_and_get_csrf(client: TestClient) -> str:
    email = f"placement-{uuid.uuid4().hex[:8]}@example.com"
    res = client.post(
        "/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "display_name": "Placement Tester",
        },
    )
    assert res.status_code == 201, res.text
    return res.json()["csrf_token"]


def test_placement_submit_and_history() -> None:
    client = TestClient(app)
    csrf = _register_and_get_csrf(client)

    submit_res = client.post(
        "/placement/submit",
        headers={CSRF_HEADER_NAME: csrf},
        json={"score": 7, "total_questions": 10, "answers": {"q1": "a"}},
    )
    assert submit_res.status_code == 201, submit_res.text
    body = submit_res.json()
    assert body["cefr_level"] == "B2"
    assert body["score"] == 7
    assert body["total_questions"] == 10

    hist_res = client.get("/placement/history")
    assert hist_res.status_code == 200
    items = hist_res.json()
    assert any(item["id"] == body["id"] for item in items)


def test_placement_rejects_score_above_total() -> None:
    client = TestClient(app)
    csrf = _register_and_get_csrf(client)

    res = client.post(
        "/placement/submit",
        headers={CSRF_HEADER_NAME: csrf},
        json={"score": 11, "total_questions": 10},
    )
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "invalid_request"


def test_placement_requires_authentication() -> None:
    client = TestClient(app)
    res = client.get("/placement/history")
    assert res.status_code == 401
