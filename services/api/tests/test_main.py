from fastapi.testclient import TestClient

from triare_api.agents import AgentKind, AuthMode
from triare_api.main import app

client = TestClient(app)


def test_health() -> None:
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_agents_offer_codex_and_claude_code() -> None:
    res = client.get("/agents")
    assert res.status_code == 200
    kinds = {(a["kind"], a["auth"]) for a in res.json()}
    assert (AgentKind.CODEX, AuthMode.API_KEY) in kinds
    assert (AgentKind.CLAUDE_CODE, AuthMode.OWN_SIGN_IN) in kinds


def test_claude_plan_runs_in_terminal_not_acp() -> None:
    plan = [a for a in client.get("/agents").json() if a["auth"] == AuthMode.OWN_SIGN_IN]
    assert all(a["driven_via"] == "terminal" for a in plan)
