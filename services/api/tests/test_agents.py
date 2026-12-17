import pytest
from pydantic import ValidationError

from triare_api.agents import AGENT_OPTIONS, AgentKind, AgentOption, AuthMode


def test_exactly_the_three_mvp_options() -> None:
    assert {(o.kind, o.auth) for o in AGENT_OPTIONS} == {
        (AgentKind.CODEX, AuthMode.API_KEY),
        (AgentKind.CLAUDE_CODE, AuthMode.API_KEY),
        (AgentKind.CLAUDE_CODE, AuthMode.OWN_SIGN_IN),
    }
    assert len(AGENT_OPTIONS) == 3


def test_codex_never_uses_a_consumer_sign_in() -> None:
    codex = [o for o in AGENT_OPTIONS if o.kind is AgentKind.CODEX]
    assert all(o.auth is AuthMode.API_KEY for o in codex)


def test_own_sign_in_always_runs_the_unmodified_program_in_a_terminal() -> None:
    # Anthropic allows a Claude plan only inside the unmodified Claude Code program.
    for option in AGENT_OPTIONS:
        if option.auth is AuthMode.OWN_SIGN_IN:
            assert option.kind is AgentKind.CLAUDE_CODE
            assert option.driven_via == "terminal"
        else:
            assert option.driven_via == "acp"


def test_labels_are_unique_and_plain() -> None:
    labels = [o.label for o in AGENT_OPTIONS]
    assert len(set(labels)) == len(labels)
    assert all(label.strip() == label and label for label in labels)


def test_options_are_frozen() -> None:
    with pytest.raises(ValidationError):
        AGENT_OPTIONS[0].label = "changed"  # type: ignore[misc]


def test_options_reject_unknown_fields() -> None:
    with pytest.raises(ValidationError):
        AgentOption.model_validate(
            {"kind": "codex", "auth": "api_key", "label": "x", "driven_via": "acp", "x": 1}
        )


def test_options_reject_unknown_agents() -> None:
    with pytest.raises(ValidationError):
        AgentOption.model_validate(
            {"kind": "gemini", "auth": "api_key", "label": "x", "driven_via": "acp"}
        )
