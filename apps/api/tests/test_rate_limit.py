from fastapi.testclient import TestClient

from yokbisainggris_api.core.rate_limit import auth_rate_limiter
from yokbisainggris_api.main import app


def test_login_rate_limit_returns_429() -> None:
    auth_rate_limiter.reset()
    client = TestClient(app)

    for _ in range(10):
        res = client.post(
            "/auth/login",
            json={
                "email": "missing@example.com",
                "password": "WrongPassword!",
            },
        )
        assert res.status_code == 401

    res_limited = client.post(
        "/auth/login",
        json={
            "email": "missing@example.com",
            "password": "WrongPassword!",
        },
    )
    assert res_limited.status_code == 429
    auth_rate_limiter.reset()