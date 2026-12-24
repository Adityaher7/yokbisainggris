import uuid

from fastapi.testclient import TestClient

from yokbisainggris_api.core.auth import CSRF_HEADER_NAME
from yokbisainggris_api.main import app


def test_profile_get_and_update() -> None:
    client = TestClient(app)
    unique_email = f"profile_{uuid.uuid4().hex[:8]}@example.com"
    password = "StrongPassword123!"

    # 1. Belum login -> GET /profile harus 401
    res_unauth = client.get("/profile")
    assert res_unauth.status_code == 401

    # 2. Register user baru
    res_reg = client.post(
        "/auth/register",
        json={
            "email": unique_email,
            "password": password,
            "display_name": "Awal",
        },
    )
    assert res_reg.status_code == 201
    csrf_token = res_reg.json()["csrf_token"]

    # 3. GET /profile -> cek data awal termasuk native_mode_enabled
    res_get = client.get("/profile")
    assert res_get.status_code == 200
    data = res_get.json()
    assert data["display_name"] == "Awal"
    assert data["timezone"] == "UTC"
    assert data["native_mode_enabled"] is False
    assert data["profile_visibility"] == "private"
    assert data["version"] == 1

    # 4. PATCH /profile tanpa CSRF token -> harus 403
    res_patch_no_csrf = client.patch(
        "/profile",
        json={"display_name": "Baru"},
    )
    assert res_patch_no_csrf.status_code == 403

    # 5. PATCH /profile dengan native_mode_enabled=null -> harus 422 (bukan 500)
    res_patch_null = client.patch(
        "/profile",
        headers={CSRF_HEADER_NAME: csrf_token},
        json={"native_mode_enabled": None},
    )
    assert res_patch_null.status_code == 422

    # 6. PATCH /profile dengan CSRF token yang benar -> 200 & version naik
    res_patch = client.patch(
        "/profile",
        headers={CSRF_HEADER_NAME: csrf_token},
        json={
            "display_name": "Budi Santoso",
            "timezone": "Asia/Jakarta",
            "profile_visibility": "friends",
        },
    )
    assert res_patch.status_code == 200
    updated = res_patch.json()
    assert updated["display_name"] == "Budi Santoso"
    assert updated["timezone"] == "Asia/Jakarta"
    assert updated["native_mode_enabled"] is False
    assert updated["profile_visibility"] == "friends"
    assert updated["version"] == 2

    # 7. Toggle Native Mode ON -> persist di DB
    res_native_on = client.patch(
        "/profile",
        headers={CSRF_HEADER_NAME: csrf_token},
        json={"native_mode_enabled": True},
    )
    assert res_native_on.status_code == 200
    on_data = res_native_on.json()
    assert on_data["native_mode_enabled"] is True
    assert on_data["display_name"] == "Budi Santoso"
    assert on_data["version"] == 3

    res_get_on = client.get("/profile")
    assert res_get_on.status_code == 200
    assert res_get_on.json()["native_mode_enabled"] is True

    # 8. Toggle Native Mode OFF -> persist di DB tanpa mengubah field lain
    res_native_off = client.patch(
        "/profile",
        headers={CSRF_HEADER_NAME: csrf_token},
        json={"native_mode_enabled": False},
    )
    assert res_native_off.status_code == 200
    off_data = res_native_off.json()
    assert off_data["native_mode_enabled"] is False
    assert off_data["display_name"] == "Budi Santoso"
    assert off_data["timezone"] == "Asia/Jakarta"
    assert off_data["version"] == 4

    # 9. Bersihkan session
    res_logout = client.post(
        "/auth/logout",
        headers={CSRF_HEADER_NAME: csrf_token},
    )
    assert res_logout.status_code == 204
