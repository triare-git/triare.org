-- Triare initial schema (spec v0.2, data model sketch).
-- Every table belongs to one user, and row-level security lets a signed-in user reach only
-- their own rows. The anonymous role gets nothing. provider_keys is server-only.

create extension if not exists vector with schema extensions;

-- users: account and plan. One row per auth.users row.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'free' check (plan in ('free')),
  sandbox_seconds_used_this_month integer not null default 0 check (sandbox_seconds_used_this_month >= 0),
  created_at timestamptz not null default now()
);

-- provider_keys: users' own model API keys, encrypted by the API before they are stored.
-- Claude plan sign-ins are never stored here or anywhere else.
create table public.provider_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  provider text not null check (provider in ('openai', 'anthropic')),
  ciphertext bytea not null,
  last_four text not null check (char_length(last_four) = 4),
  created_at timestamptz not null default now(),
  unique (user_id, provider)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  github_repo text not null,               -- owner/name
  github_installation_id bigint,
  template text,                           -- set when the project started from a template
  stage text not null default 'idea' check (stage in ('idea', 'building', 'testing', 'live')),
  wings_status text not null default 'unchecked'
    check (wings_status in ('unchecked', 'passing', 'failing')),
  agent text not null default 'codex' check (agent in ('codex', 'claude_code')),
  created_at timestamptz not null default now(),
  unique (user_id, github_repo)
);

create table public.timeline_events (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  kind text not null check (kind in ('change', 'stage', 'next_step', 'finding', 'note')),
  actor text not null check (actor in ('user', 'agent', 'wings')),
  summary text not null,
  run_id uuid,
  created_at timestamptz not null default now()
);

create table public.brain_entries (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  kind text not null check (kind in ('decision', 'summary', 'code_map')),
  content text not null,
  embedding extensions.vector(1536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.runs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  agent text not null check (agent in ('codex', 'claude_code')),
  prompt text not null,
  branch text,
  status text not null default 'queued'
    check (status in ('queued', 'running', 'needs_review', 'merged', 'failed', 'cancelled')),
  sandbox_seconds integer not null default 0 check (sandbox_seconds >= 0),
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

alter table public.timeline_events
  add constraint timeline_events_run_id_fkey foreign key (run_id) references public.runs (id) on delete set null;

create table public.previews (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.runs (id) on delete cascade,
  sandbox_id text not null,
  url text not null,
  expires_at timestamptz not null
);

create table public.wings_findings (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  run_id uuid references public.runs (id) on delete set null,
  check_name text not null check (check_name in ('secrets', 'dependencies', 'rules', 'rls')),
  severity text not null check (severity in ('low', 'medium', 'high', 'critical')),
  file text,
  title text not null,
  status text not null default 'open' check (status in ('open', 'fixed', 'dismissed')),
  created_at timestamptz not null default now()
);

create index on public.projects (user_id);
create index on public.timeline_events (project_id, created_at desc);
create index on public.brain_entries (project_id);
create index on public.runs (project_id, created_at desc);
create index on public.previews (run_id);
create index on public.wings_findings (project_id, status);

-- Row-level security ---------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.provider_keys enable row level security;
alter table public.projects enable row level security;
alter table public.timeline_events enable row level security;
alter table public.brain_entries enable row level security;
alter table public.runs enable row level security;
alter table public.previews enable row level security;
alter table public.wings_findings enable row level security;

-- Clients only read; every write goes through the API with the service role.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.profiles, public.projects, public.timeline_events, public.brain_entries,
  public.runs, public.previews, public.wings_findings to authenticated;
-- provider_keys: no grants at all to anon or authenticated.

create function public.owns_project(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.projects p
    where p.id = p_project_id and p.user_id = (select auth.uid())
  );
$$;
revoke all on function public.owns_project(uuid) from public, anon;
grant execute on function public.owns_project(uuid) to authenticated;

create policy "own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy "own projects" on public.projects
  for select to authenticated using (user_id = (select auth.uid()));

create policy "own timeline" on public.timeline_events
  for select to authenticated using (public.owns_project(project_id));

create policy "own brain" on public.brain_entries
  for select to authenticated using (public.owns_project(project_id));

create policy "own runs" on public.runs
  for select to authenticated using (public.owns_project(project_id));

create policy "own previews" on public.previews
  for select to authenticated using (
    exists (select 1 from public.runs r where r.id = run_id and public.owns_project(r.project_id))
  );

create policy "own findings" on public.wings_findings
  for select to authenticated using (public.owns_project(project_id));

-- New sign-ups get a free profile.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
