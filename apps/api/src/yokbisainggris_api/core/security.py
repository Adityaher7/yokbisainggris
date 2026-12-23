import hashlib
import hmac
import secrets

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerifyMismatchError

# Konfigurasi Argon2id (default argon2-cffi sudah memakai Type.ID / Argon2id)
_password_hasher = PasswordHasher(
    time_cost=3,
    memory_cost=65536,  # 64 MiB
    parallelism=4,
)


def hash_password(plain_password: str) -> str:
    """Hash password menggunakan Argon2id dengan salt acak unik."""
    return _password_hasher.hash(plain_password)


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verifikasi password terhadap hash Argon2id."""
    try:
        return _password_hasher.verify(password_hash, plain_password)
    except (VerifyMismatchError, InvalidHashError):
        return False


def password_needs_rehash(password_hash: str) -> bool:
    """Cek apakah parameter hash lama perlu di-upgrade saat user login."""
    return _password_hasher.check_needs_rehash(password_hash)


def generate_opaque_token(nbytes: int = 32) -> str:
    """Buat token acak aman (URL-safe) untuk session, CSRF, atau undangan."""
    return secrets.token_urlsafe(nbytes)


def hash_token(raw_token: str) -> str:
    """Hash token dengan SHA-256 sebelum disimpan ke database."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def verify_token_hash(raw_token: str, expected_hash: str) -> bool:
    """Bandingkan hash token secara constant-time (anti timing attack)."""
    actual_hash = hash_token(raw_token)
    return hmac.compare_digest(actual_hash, expected_hash)