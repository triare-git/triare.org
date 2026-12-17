import pytest

from triare_api.config import Settings, get_settings


def test_defaults_without_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    for name in ("TRIARE_ENV", "TRIARE_E2B_API_KEY", "TRIARE_FREE_SANDBOX_HOURS_PER_MONTH"):
        monkeypatch.delenv(name, raising=False)
    settings = Settings(_env_file=None)
    assert settings.env == "development"
    assert settings.e2b_api_key is None
    assert settings.free_sandbox_hours_per_month == 10


def test_reads_prefixed_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("TRIARE_ENV", "test")
    monkeypatch.setenv("TRIARE_FREE_SANDBOX_HOURS_PER_MONTH", "3")
    settings = Settings(_env_file=None)
    assert settings.env == "test"
    assert settings.free_sandbox_hours_per_month == 3


def test_ignores_unprefixed_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("TRIARE_ENV", raising=False)
    monkeypatch.setenv("ENV", "production")
    assert Settings(_env_file=None).env == "development"


def test_secrets_never_show_in_repr(monkeypatch: pytest.MonkeyPatch) -> None:
    secret = "e2b-secret-value-123"  # noqa: S105 - test value
    monkeypatch.setenv("TRIARE_E2B_API_KEY", secret)
    settings = Settings(_env_file=None)
    assert secret not in repr(settings)
    assert secret not in str(settings.model_dump())
    assert settings.e2b_api_key is not None
    assert settings.e2b_api_key.get_secret_value() == secret


def test_rejects_a_bad_number(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("TRIARE_FREE_SANDBOX_HOURS_PER_MONTH", "lots")
    with pytest.raises(ValueError, match="free_sandbox_hours_per_month"):
        Settings(_env_file=None)


def test_settings_are_cached() -> None:
    assert get_settings() is get_settings()
