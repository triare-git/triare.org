"""Coding agents Triare can run in a project's sandbox.

MVP agents (spec v0.2, decision 1):
- Codex CLI with the user's own OpenAI API key, driven through the OpenHands ACP agent.
- Claude Code, either with the user's Anthropic API key (ACP adapter) or on the user's own
  Claude plan. On a plan, Triare runs the unmodified Claude Code program in the sandbox
  terminal and the user signs in through Claude Code's own sign-in. Triare never collects,
  stores or relays that sign-in, and never pays for the usage.
"""

from enum import StrEnum

from pydantic import BaseModel, ConfigDict


class AgentKind(StrEnum):
    CODEX = "codex"
    CLAUDE_CODE = "claude_code"


class AuthMode(StrEnum):
    API_KEY = "api_key"  # key stored encrypted in provider_keys, passed as a masked secret
    OWN_SIGN_IN = "own_sign_in"  # the agent's own sign-in inside the sandbox terminal


class AgentOption(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")

    kind: AgentKind
    auth: AuthMode
    label: str
    driven_via: str


AGENT_OPTIONS: list[AgentOption] = [
    AgentOption(
        kind=AgentKind.CODEX,
        auth=AuthMode.API_KEY,
        label="Codex with your OpenAI API key",
        driven_via="acp",
    ),
    AgentOption(
        kind=AgentKind.CLAUDE_CODE,
        auth=AuthMode.API_KEY,
        label="Claude Code with your Anthropic API key",
        driven_via="acp",
    ),
    AgentOption(
        kind=AgentKind.CLAUDE_CODE,
        auth=AuthMode.OWN_SIGN_IN,
        label="Claude Code on your own Claude plan",
        driven_via="terminal",
    ),
]
