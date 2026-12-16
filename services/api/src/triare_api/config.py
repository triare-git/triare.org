"""Settings, read from environment variables (prefix TRIARE_)."""

from functools import lru_cache

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="TRIARE_", env_file=".env", extra="ignore")

    env: str = "development"

    # Supabase: auth, Postgres, pgvector, storage.
    supabase_url: str | None = None
    supabase_service_role_key: SecretStr | None = None

    # E2B runs one sandbox per project. Triare pays for it, so it is capped.
    e2b_api_key: SecretStr | None = None
    free_sandbox_hours_per_month: int = 10

    # Key used to encrypt users' own provider API keys at rest.
    provider_key_encryption_key: SecretStr | None = None


@lru_cache
def get_settings() -> Settings:
    return Settings()
