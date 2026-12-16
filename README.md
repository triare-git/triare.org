# Triare

Know where your app stands and ship it securely.

Triare remembers your whole project, tracks where it stands, and lets you build and fix it from your phone with any AI agent, secure by default. Web app for https://triare.org.

## Layout

| Path | What it is |
| --- | --- |
| `apps/web` | React + Vite app, wrapped with Capacitor for Android and iOS |
| `services/api` | Python (FastAPI) API: drives agents in sandboxes, keeps the project brain, gates merges with Wings |
| `supabase/migrations` | Database schema with row-level security |
| `supabase/tests` | Row-level security tests that run the migrations in an in-memory Postgres |
| `docs` | Product notes and decisions |

## Run it

```bash
# API
cd services/api && uv sync && uv run uvicorn triare_api.main:app --reload

# Web
cd apps/web && npm install && npm run dev

# Database tests
cd supabase && npm install && npm test
```

## MVP phases

1. **Foundations:** OpenHands Agent Server in an E2B sandbox; Codex and Claude Code each fix a bug on a sample repo.
2. **Connect and brain:** GitHub App, repo import, project brain and plain-words timeline.
3. **Phone fix loop:** chat a fix, see the preview, tap Merge.
4. **Wings v1:** secrets, dependencies, rules and row-level security checks gate every merge.
5. **Private beta:** 10 to 20 vibe coders.

See `docs/product.md` for the summary of the spec.
