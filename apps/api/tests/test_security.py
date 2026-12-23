from yokbisainggris_api.core.security import (
    generate_opaque_token,
    hash_password,
    hash_token,
    verify_password,
    verify_token_hash,
)


def test_password_hash_and_verify() -> None:
    pw = "SangatRahasia!123"
    hashed = hash_password(pw)

    assert hashed != pw
    assert hashed.startswith("$argon2id$")
    assert verify_password(pw, hashed) is True
    assert verify_password("SalahPassword", hashed) is False


def test_verify_password_invalid_hash_returns_false() -> None:
    assert verify_password("apaaja", "bukan-hash-valid") is False


def test_opaque_token_and_hash_verify() -> None:
    token = generate_opaque_token()
    token_hash = hash_token(token)

    assert len(token) >= 32
    assert token != token_hash
    assert verify_token_hash(token, token_hash) is True
    assert verify_token_hash("token-palsu", token_hash) is False