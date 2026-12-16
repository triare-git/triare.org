# Triare product summary

Source of truth: the Claude Doc "Triare product definition v0.2" (16 Dec 2026). This file is the short version for people and agents working in the repo.

## Promise

Know where your app stands and ship it securely.

## Users

- **MVP:** vibe coders who build real apps with AI tools (Lovable, Bolt, Cursor, Claude Code) without deep coding skills, and keep the code in GitHub.
- **After MVP:** developers, with the same features and more control.

## MVP scope

| Feature | In the MVP |
| --- | --- |
| Entry | Connect a GitHub repo through the Triare GitHub App, or start from one template (React + Supabase) |
| Project brain | Per-project memory of decisions, summaries and the code map, written after each agent run and handed to the next |
| Timeline | Stage (idea, building, testing, live), what was done, what's next, open issues, in plain words |
| Fix from phone | Chat a fix; the agent works on a branch in the sandbox; the user sees a summary, preview and Wings result, then taps Merge |
| Live preview | Dev server in the sandbox on a temporary URL |
| Wings v1 | gitleaks, osv-scanner, Opengrep with Triare's own rules, Supabase anonymous-access test; runs before every merge |
| Agents | Codex CLI with the user's OpenAI API key; Claude Code with an Anthropic API key or on the user's own Claude plan |
| Connectors | GitHub and Supabase |

## Decisions (accepted 16 Dec 2026)

- Agents: Codex CLI (user's OpenAI key) and Claude Code (user's Claude plan or Anthropic key).
- Sandboxes: E2B, one per project.
- Accounts: free only; 10 sandbox hours a month per account.
- Phone app: Capacitor from the same React code as web.
- Apply to OpenAI's Sign in with ChatGPT program.
- Trademark search on TRIARE before launch, with a backup name.

## Claude plans

Triare may use a user's Claude plan only by running the unmodified Claude Code program in the sandbox, with the user signing in through Claude Code's own sign-in. Triare never collects, stores or relays that sign-in, never pays for the usage, and accepts Anthropic's Commercial Terms. Running Claude through the Agent SDK or the ACP adapter needs an API key.

## Architecture

The phone or web app talks only to the Triare API. The API drives the agent through the OpenHands Agent Server in the project's E2B sandbox, keeps the brain and timeline in Supabase, and merges through the GitHub App once Wings passes. The brain is also written into the sandbox as a context file before each run, so any agent reads it.
