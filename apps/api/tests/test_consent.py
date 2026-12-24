import uuid

from fastapi.testclient import TestClient

from yokbisainggris_api.core.auth import CSRF_HEADER_NAME
from yokbisainggris_api.main import app


def _register_and_get_csrf(client: TestClient) -> str:
    email = f"consent-{uuid.uuid4().hex[:8]}@example.com"
    res = client.post(
        "/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "display_name": "Consent Tester",
        },
    )
    assert res.status_code == 201, res.text
    return res.json()["csrf_token"]


def test_consent_grant_list_and_revoke() -> None:
    client = TestClient(app)
    csrf = _register_and_get_csrf(client)

    grant_res = client.post(
        "/consents",
        headers={CSRF_HEADER_NAME: csrf},
        json={
            "consent_type": "privacy_policy",
            "policy_version": "1.0.0",
            "source": "onboarding",
        },
    )
    assert grant_res.status_code == 201, grant_res.text
    granted = grant_res.json()
    assert granted["consent_type"] == "privacy_policy"
    assert granted["status"] == "granted"
    assert granted["revoked_at"] is None

    list_res = client.get("/consents")
    assert list_res.status_code == 200
    items = list_res.json()
    assert any(item["id"] == granted["id"] for item in items)

    revoke_res = client.post(
        f"/consents/{granted['id']}/revoke",
        headers={CSRF_HEADER_NAME: csrf},
        json={"reason": "user withdrew consent"},
    )
    assert revoke_res.status_code == 200, revoke_res.text
    revoked = revoke_res.json()
    assert revoked["status"] == "revoked"
    assert revoked["revoked_at"] is not None
    assert revoked["reason"] == "user withdrew consent"


def test_consent_requires_authentication() -> None:
    client = TestClient(app)
    res = client.get("/consents")
    assert res.status_code == 401
