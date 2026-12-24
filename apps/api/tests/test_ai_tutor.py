import uuid

from fastapi.testclient import TestClient

from yokbisainggris_api.core.auth import CSRF_HEADER_NAME
from yokbisainggris_api.main import app


def _register_and_get_csrf(client: TestClient) -> str:
    email = f"tutor-{uuid.uuid4().hex[:8]}@example.com"
    res = client.post(
        "/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "display_name": "Tutor Tester",
        },
    )
    assert res.status_code == 201, res.text
    return res.json()["csrf_token"]


def test_ai_tutor_blocks_without_consent() -> None:
    client = TestClient(app)
    csrf = _register_and_get_csrf(client)

    res = client.post(
        "/ai-tutor/sessions",
        headers={CSRF_HEADER_NAME: csrf},
        json={"title": "Blocked Session", "cefr_level": "B1"},
    )
    assert res.status_code == 403
    assert res.json()["error"]["code"] == "forbidden"


def test_ai_tutor_session_and_message_with_consent() -> None:
    client = TestClient(app)
    csrf = _register_and_get_csrf(client)

    grant_res = client.post(
        "/consents",
        headers={CSRF_HEADER_NAME: csrf},
        json={
            "consent_type": "ai_processing",
            "policy_version": "1.0.0",
            "source": "test",
        },
    )
    assert grant_res.status_code == 201, grant_res.text

    session_res = client.post(
        "/ai-tutor/sessions",
        headers={CSRF_HEADER_NAME: csrf},
        json={"title": "Daily Speaking", "cefr_level": "B1"},
    )
    assert session_res.status_code == 201, session_res.text
    tutor_session = session_res.json()

    turn_res = client.post(
        f"/ai-tutor/sessions/{tutor_session['id']}/messages",
        headers={CSRF_HEADER_NAME: csrf},
        json={"content": "I went to the market yesterday."},
    )
    assert turn_res.status_code == 201, turn_res.text
    turn = turn_res.json()
    assert turn["user_message"]["role"] == "user"
    assert turn["assistant_message"]["role"] == "assistant"
    assert "B1" in turn["assistant_message"]["content"]

    msg_res = client.get(f"/ai-tutor/sessions/{tutor_session['id']}/messages")
    assert msg_res.status_code == 200
    assert len(msg_res.json()) == 2


def test_ai_tutor_blocks_after_consent_revoked() -> None:
    client = TestClient(app)
    csrf = _register_and_get_csrf(client)

    grant_res = client.post(
        "/consents",
        headers={CSRF_HEADER_NAME: csrf},
        json={
            "consent_type": "ai_processing",
            "policy_version": "1.0.0",
            "source": "test",
        },
    )
    assert grant_res.status_code == 201, grant_res.text
    consent_id = grant_res.json()["id"]

    session_res = client.post(
        "/ai-tutor/sessions",
        headers={CSRF_HEADER_NAME: csrf},
        json={"title": "Revocable Session", "cefr_level": "A2"},
    )
    assert session_res.status_code == 201, session_res.text
    tutor_session = session_res.json()

    first_turn = client.post(
        f"/ai-tutor/sessions/{tutor_session['id']}/messages",
        headers={CSRF_HEADER_NAME: csrf},
        json={"content": "I study English every night."},
    )
    assert first_turn.status_code == 201, first_turn.text

    revoke_res = client.post(
        f"/consents/{consent_id}/revoke",
        headers={CSRF_HEADER_NAME: csrf},
        json={"reason": "User revoked AI processing consent"},
    )
    assert revoke_res.status_code == 200, revoke_res.text
    assert revoke_res.json()["status"] == "revoked"

    blocked_msg = client.post(
        f"/ai-tutor/sessions/{tutor_session['id']}/messages",
        headers={CSRF_HEADER_NAME: csrf},
        json={"content": "Should be blocked after revocation."},
    )
    assert blocked_msg.status_code == 403
    assert blocked_msg.json()["error"]["code"] == "forbidden"

    blocked_session = client.post(
        "/ai-tutor/sessions",
        headers={CSRF_HEADER_NAME: csrf},
        json={"title": "After Revocation", "cefr_level": "A2"},
    )
    assert blocked_session.status_code == 403
    assert blocked_session.json()["error"]["code"] == "forbidden"


def test_ai_tutor_llm_fallback_on_error(monkeypatch) -> None:
    from yokbisainggris_api.core.config import settings
    from yokbisainggris_api.services import ai_tutor_llm

    monkeypatch.setattr(settings, "ai_tutor_provider", "openai_compatible")
    monkeypatch.setattr(settings, "ai_tutor_api_key", None)

    reply, provider = ai_tutor_llm.generate_tutor_reply("I like coffee.", "A2")
    assert provider == "stub"
    assert "A2" in reply
