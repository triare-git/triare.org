# Working in this repo

Triare is a monorepo. Read `docs/product.md` before larger changes.

## Checks to run before you push

- `services/api`: `uv run ruff check . && uv run ruff format --check . && uv run pytest`
- `apps/web`: `npm run lint && npm test && npm run build`
- `supabase`: `npm test`

CI runs the same checks plus a gitleaks secret scan on every pull request.

## Rules

- Never commit secrets. Settings come from `TRIARE_*` (API) and `VITE_TRIARE_*` (web) environment variables; keep `.env.example` files in step.
- Database changes are new files in `supabase/migrations`, named `YYYYMMDDHHMMSS_description.sql`. Never edit an applied migration.
- Every new table enables row-level security, revokes default grants from `anon` and `authenticated`, and gets a test in `supabase/tests`. Supabase grants new tables to `anon` by default, so each migration has to revoke again.
- Clients only read through row-level security. Every write goes through the API with the service role.
- `provider_keys` is server-only and holds encrypted keys. Claude plan sign-ins are never collected or stored anywhere: Claude Code runs unmodified in the sandbox terminal and the user signs in there.
- Agent code runs only in sandboxes with no production secrets.
- Keep OpenHands behind a thin adapter in `services/api`; pin its versions; don't use the OpenHands name for Triare features.
