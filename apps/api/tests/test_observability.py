import uuid

from fastapi import HTTPException
from fastapi.testclient import TestClient

from yokbisainggris_api.core.audit import redact_metadata
from yokbisainggris_api.core.observability import REQUEST_ID_HEADER
from yokbisainggris_api.core.rbac import ensure_owner_or_404
from yokbisainggris_api.main import app


def test_health_sets_request_id_header() -> None:
    client = TestClient(app)
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    assert REQUEST_ID_HEADER in response.headers
    assert response.headers[REQUEST_ID_HEADER]


def test_health_echoes_incoming_request_id() -> None:
    client = TestClient(app)
    custom_id = "req-test-12345"
    response = client.get("/health", headers={REQUEST_ID_HEADER: custom_id})
    assert response.status_code == 200
    assert response.headers[REQUEST_ID_HEADER] == custom_id


def test_error_envelope_for_not_found() -> None:
    client = TestClient(app)
    response = client.get("/does-not-exist")
    assert response.status_code == 404
    body = response.json()
    assert "error" in body
    assert body["error"]["code"] == "not_found"
    assert body["error"]["request_id"] == response.headers[REQUEST_ID_HEADER]


def test_ensure_owner_or_404() -> None:
    user_a = uuid.uuid4()
    user_b = uuid.uuid4()
    ensure_owner_or_404(user_a, user_a)
    try:
        ensure_owner_or_404(user_a, user_b)
        raise AssertionError("Expected HTTPException(404)")
    except HTTPException as exc:
        assert exc.status_code == 404


def test_redact_metadata_strips_sensitive_keys() -> None:
    result = redact_metadata(
        {
            "password": "secret-value",
            "token": "raw-token",
            "action_detail": "ok",
        }
    )
    assert result == {
        "password": "[REDACTED]",
        "token": "[REDACTED]",
        "action_detail": "ok",
    }
