from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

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

            if any(not origin.startswith("https://") for origin in self.cors_origins):
                raise ValueError("Production CORS origins must use HTTPS.")

        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
