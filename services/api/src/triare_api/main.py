"""FastAPI app. The phone and web app talk only to this API."""

from fastapi import FastAPI

from triare_api import __version__
from triare_api.agents import AGENT_OPTIONS, AgentOption
from triare_api.config import get_settings

app = FastAPI(title="Triare API", version=__version__)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "version": __version__, "env": get_settings().env}


@app.get("/agents")
def list_agents() -> list[AgentOption]:
    """Agent options a user can pick for a project."""
    return AGENT_OPTIONS
