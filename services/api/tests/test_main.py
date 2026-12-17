from fastapi.testclient import TestClient

from triare_api import __version__
from triare_api.agents import AGENT_OPTIONS
from triare_api.main import app

client = TestClient(app)


def test_health() -> None:
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "version": __version__, "env": "development"}


def test_agents_match_the_catalogue_exactly() -> None:
    res = client.get("/agents")
    assert res.status_code == 200
    assert res.json() == [o.model_dump(mode="json") for o in AGENT_OPTIONS]


def test_unknown_route_is_404() -> None:
    assert client.get("/nope").status_code == 404


def test_health_is_read_only() -> None:
    assert client.post("/health").status_code == 405
