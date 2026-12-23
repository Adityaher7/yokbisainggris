import pytest
from pydantic import ValidationError

from yokbisainggris_api.core.config import Settings


def test_production_accepts_https_origins():
    settings = Settings(
        _env_file=None,
        app_env="production",
        debug=False,
        cors_origins=["https://example.com"],
    )

    assert settings.cors_origins == ["https://example.com"]


def test_production_rejects_debug_mode():
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            app_env="production",
            debug=True,
            cors_origins=["https://example.com"],
        )


def test_production_rejects_http_origins():
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            app_env="production",
            debug=False,
            cors_origins=["http://example.com"],
        )


def test_cors_rejects_wildcard():
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            app_env="development",
            cors_origins=["*"],
        )


def test_cors_rejects_empty_origins():
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            app_env="development",
            cors_origins=[],
        )
