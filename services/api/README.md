# Triare API

Python service that drives coding agents in each project's sandbox, keeps the project brain in Supabase, and merges through the GitHub App once Wings passes.

```bash
uv sync
uv run uvicorn triare_api.main:app --reload
uv run pytest
uv run ruff check . && uv run ruff format --check .
```

Settings come from `TRIARE_*` environment variables; see `.env.example`.
