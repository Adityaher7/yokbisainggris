import uuid

from fastapi.testclient import TestClient

from yokbisainggris_api.core.auth import CSRF_HEADER_NAME
from yokbisainggris_api.main import app


def test_invitation_create_validate_redeem_revoke() -> None:
    client = TestClient(app)
    creator_email = f"creator_{uuid.uuid4().hex[:8]}@example.com"
    invitee_email = f"invitee_{uuid.uuid4().hex[:8]}@example.com"
    password = "StrongPassword123!"

    # 1. Register pembuat undangan
    res_creator = client.post(
        "/auth/register",
        json={
            "email": creator_email,
            "password": password,
            "display_name": "Creator",
        },
    )
    assert res_creator.status_code == 201
    creator_csrf = res_creator.json()["csrf_token"]

    # 2. Buat undangan untuk invitee_email (max_uses=2 agar bisa tes revoke)
    res_create = client.post(
        "/invitations",
        headers={CSRF_HEADER_NAME: creator_csrf},
        json={
            "intended_email": invitee_email,
            "role_ceiling": "learner",
            "expires_in_hours": 24,
            "max_uses": 2,
        },
    )
    assert res_create.status_code == 201
    created = res_create.json()
    invitation_id = created["invitation"]["id"]
    raw_token = created["token"]
# 2b. List undangan milik creator -> harus berisi invitation yang baru dibuat
    res_list = client.get("/invitations")
    assert res_list.status_code == 200
    listed = res_list.json()
    assert len(listed) == 1
    assert listed[0]["id"] == invitation_id
    # 3. Validate dengan email yang salah -> valid: False
    res_val_wrong = client.post(
        "/invitations/validate",
        json={"token": raw_token, "email": "salah@example.com"},
    )
    assert res_val_wrong.status_code == 200
    assert res_val_wrong.json()["valid"] is False

    # 4. Validate dengan email yang benar -> valid: True
    res_val_ok = client.post(
        "/invitations/validate",
        json={"token": raw_token, "email": invitee_email},
    )
    assert res_val_ok.status_code == 200
    val_data = res_val_ok.json()
    assert val_data["valid"] is True
    assert val_data["remaining_uses"] == 2

    # 5. Logout creator, lalu register & login sebagai invitee
    client.post("/auth/logout", headers={CSRF_HEADER_NAME: creator_csrf})
    res_invitee = client.post(
        "/auth/register",
        json={
            "email": invitee_email,
            "password": password,
            "display_name": "Invitee",
        },
    )
    assert res_invitee.status_code == 201
    invitee_csrf = res_invitee.json()["csrf_token"]

    # 6. Invitee redeem undangan -> 200
    res_redeem = client.post(
        "/invitations/redeem",
        headers={CSRF_HEADER_NAME: invitee_csrf},
        json={"token": raw_token},
    )
    assert res_redeem.status_code == 200
    assert res_redeem.json()["invitation_id"] == invitation_id

    # 7. Invitee mencoba redeem ulang -> harus 409 Conflict
    res_redeem_dup = client.post(
        "/invitations/redeem",
        headers={CSRF_HEADER_NAME: invitee_csrf},
        json={"token": raw_token},
    )
    assert res_redeem_dup.status_code == 409

    # 8. Login ulang sebagai creator lalu revoke undangan
    client.post("/auth/logout", headers={CSRF_HEADER_NAME: invitee_csrf})
    res_login_creator = client.post(
        "/auth/login",
        json={"email": creator_email, "password": password},
    )
    assert res_login_creator.status_code == 200
    creator_csrf_2 = res_login_creator.json()["csrf_token"]

    res_revoke = client.post(
        f"/invitations/{invitation_id}/revoke",
        headers={CSRF_HEADER_NAME: creator_csrf_2},
    )
    assert res_revoke.status_code == 200
    assert res_revoke.json()["revoked_at"] is not None

    # 9. Validate setelah di-revoke -> harus valid: False
    res_val_revoked = client.post(
        "/invitations/validate",
        json={"token": raw_token, "email": invitee_email},
    )
    assert res_val_revoked.status_code == 200
    assert res_val_revoked.json()["valid"] is False

    # Bersihkan session
    client.post("/auth/logout", headers={CSRF_HEADER_NAME: creator_csrf_2})