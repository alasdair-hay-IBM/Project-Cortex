from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[1]
DEFAULT_DATABASE_PATH = BACKEND_DIR / "cortex.db"


def resolve_database_url(database_url: str, base_dir: Path = BACKEND_DIR) -> str:
    sqlite_prefix = "sqlite:///"
    if not database_url.startswith(sqlite_prefix):
        return database_url

    database_path = database_url[len(sqlite_prefix) :]
    if database_path in {"", ":memory:"}:
        return database_url
    if database_path.startswith(("/", "\\")):
        return database_url
    if len(database_path) >= 2 and database_path[1] == ":":
        return database_url

    return f"sqlite:///{(base_dir / database_path).resolve().as_posix()}"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BACKEND_DIR / ".env", extra="ignore")

    database_url: str = f"sqlite:///{DEFAULT_DATABASE_PATH.as_posix()}"
    cors_origins: str = "http://localhost:5173"

    llm_provider: str = "stub"
    llm_fast_model: str = "claude-haiku-4-5"
    llm_capable_model: str = "claude-sonnet-4-6"
    anthropic_api_key: str = ""

    @field_validator("database_url", mode="after")
    @classmethod
    def resolve_sqlite_database_url(cls, value: str) -> str:
        return resolve_database_url(value)

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
