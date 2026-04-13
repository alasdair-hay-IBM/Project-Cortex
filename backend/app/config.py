from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./cortex.db"
    cors_origins: str = "http://localhost:5173"

    llm_provider: str = "stub"
    llm_fast_model: str = "claude-haiku-4-5"
    llm_capable_model: str = "claude-sonnet-4-6"
    anthropic_api_key: str = ""

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
