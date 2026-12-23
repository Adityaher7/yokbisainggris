import uuid

from fastapi.testclient import TestClient

from yokbisainggris_api.core.auth import CSRF_HEADER_NAME, SESSION_COOKIE_NAME
from yokbisainggris_api.main import app


def test_auth_flow_register_me_login_logout() -> None:
    client = TestClient(app)
    unique_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
    password = "StrongPassword123!"

    # 1. Belum login -> /auth/me harus 401
    res_unauth = client.get("/auth/me")
    assert res_unauth.status_code == 401

    # 2. Register
    res_reg = client.post(
        "/auth/register",
        json={
            "email": unique_email,
            "password": password,
            "display_name": "Tester",
        },
    )
    assert res_reg.status_code == 201
    reg_data = res_reg.json()
    assert reg_data["user"]["email_normalized"] == unique_email
    assert SESSION_COOKIE_NAME in res_reg.cookies
    csrf_token = reg_data["csrf_token"]

    # 3. /auth/me dengan cookie hasil register
    res_me = client.get("/auth/me")
    assert res_me.status_code == 200
    assert res_me.json()["email_normalized"] == unique_email

    # 4. Logout tanpa CSRF token -> harus 403
    res_logout_no_csrf = client.post("/auth/logout")
    assert res_logout_no_csrf.status_code == 403

    # 5. Logout dengan CSRF token yang benar -> 204
    res_logout = client.post(
        "/auth/logout",
        headers={CSRF_HEADER_NAME: csrf_token},
    )
    assert res_logout.status_code == 204

    # 6. Setelah logout -> /auth/me harus 401 lagi
    res_me_after_logout = client.get("/auth/me")
    assert res_me_after_logout.status_code == 401

    # 7. Login password salah -> 401
    res_bad_login = client.post(
        "/auth/login",
        json={"email": unique_email, "password": "WrongPassword!"},
    )
    assert res_bad_login.status_code == 401

    # 8. Login password benar -> 200 & dapat session baru
    res_login = client.post(
        "/auth/login",
        json={"email": unique_email, "password": password},
    )
    assert res_login.status_code == 200
    assert SESSION_COOKIE_NAME in res_login.cookies
    new_csrf_token = res_login.json()["csrf_token"]

    # Bersihkan session terakhir
    res_final_logout = client.post(
        "/auth/logout",
        headers={CSRF_HEADER_NAME: new_csrf_token},
    )
    assert res_final_logout.status_code == 204


def test_list_and_revoke_sessions() -> None:
    client1 = TestClient(app)
    client2 = TestClient(app)
    email = f"sessions_{uuid.uuid4().hex[:8]}@example.com"
    password = "StrongPassword123!"

    # 1. Register di perangkat 1
    res_reg = client1.post(
        "/auth/register",
        json={"email": email, "password": password, "display_name": "Multi"},
    )
    assert res_reg.status_code == 201
    csrf1 = res_reg.json()["csrf_token"]

    # 2. Login di perangkat 2
    res_login2 = client2.post(
        "/auth/login",
        json={"email": email, "password": password},
    )
    assert res_login2.status_code == 200

    # 3. Cek daftar sesi aktif dari perangkat 1 -> harus ada 2 sesi
    res_sessions = client1.get("/auth/sessions")
    assert res_sessions.status_code == 200
    sessions = res_sessions.json()
    assert len(sessions) == 2

    current = next(s for s in sessions if s["is_current"] is True)
    other = next(s for s in sessions if s["is_current"] is False)
    assert current["id"] != other["id"]

    # 4. Cabut sesi perangkat 2 dari perangkat 1
    res_revoke = client1.delete(
        f"/auth/sessions/{other['id']}",
        headers={CSRF_HEADER_NAME: csrf1},
    )
    assert res_revoke.status_code == 204

    # 5. Perangkat 2 sekarang harus ditolak (401) saat akses /auth/me
    res_me2 = client2.get("/auth/me")
    assert res_me2.status_code == 401

    # 6. Daftar sesi aktif dari perangkat 1 tinggal 1
    res_sessions_after = client1.get("/auth/sessions")
    assert res_sessions_after.status_code == 200
    assert len(res_sessions_after.json()) == 1