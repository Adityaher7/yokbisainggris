
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL

API_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=API_ROOT / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "yokbisainggris-api"
    app_env: Literal["development", "production", "testing"] = "development"
    debug: bool = False

    api_host: str = "127.0.0.1"
    api_port: int = Field(default=8000, ge=1, le=65535)

    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ]
    )

    db_host: str = "127.0.0.1"
    db_port: int = Field(default=5432, ge=1, le=65535)
    db_name: str = "yokbisainggris"

    db_app_username: str = "yokbisainggris_app"
    db_app_password: SecretStr | None = None

    db_migrator_username: str = "yokbisainggris_migrator"
    db_migrator_password: SecretStr | None = None

    ai_tutor_provider: Literal["stub", "openai_compatible"] = "stub"
    ai_tutor_api_key: SecretStr | None = None
    ai_tutor_base_url: str = "https://api.openai.com/v1"
    ai_tutor_model: str = "gpt-4o-mini"
    ai_tutor_timeout_seconds: float = Field(default=15.0, ge=1.0, le=120.0)

    def _database_url(
        self,
        username: str,
        password: SecretStr | None,
    ) -> URL:
        if password is None or not password.get_secret_value():
            raise ValueError("Database credentials are not configured.")

        return URL.create(
            drivername="postgresql+psycopg",
            username=username,
            password=password.get_secret_value(),
            host=self.db_host,
            port=self.db_port,
            database=self.db_name,
        )

    @property
    def app_database_url(self) -> URL:
        return self._database_url(
            self.db_app_username,
            self.db_app_password,
        )

    @property
    def migrator_database_url(self) -> URL:
        return self._database_url(
            self.db_migrator_username,
            self.db_migrator_password,
        )

    @field_validator("cors_origins")
    @classmethod
    def validate_cors_origins(cls, origins: list[str]) -> list[str]:
        normalized = [origin.strip().rstrip("/") for origin in origins]

        if not normalized or any(not origin for origin in normalized):
            raise ValueError("CORS origins cannot be empty.")

        if "*" in normalized:
            raise ValueError("Wildcard CORS origins are not allowed.")

        return normalized

    @model_validator(mode="after")
    def validate_environment(self):
        if self.app_env == "production":
            if self.debug:
                raise ValueError("Debug mode must be disabled in production.")

            if any(
                not origin.startswith("https://")
                for origin in self.cors_origins
            ):
                raise ValueError("Production CORS origins must use HTTPS.")

        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

