// Runs every migration in an in-memory Postgres (PGlite) with stand-ins for Supabase's
// auth schema and roles, then checks that row-level security keeps users apart and that
// the anonymous role can read nothing.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { before, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'
import { vector } from '@electric-sql/pglite-pgvector'

const MIGRATIONS = join(import.meta.dirname, '..', 'migrations')
const ALICE = '00000000-0000-0000-0000-00000000000a'
const BOB = '00000000-0000-0000-0000-00000000000b'

const SUPABASE_STUBS = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema extensions;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, public, extensions to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated;
`

let db

async function as(role, sub, sql) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [sub ?? ''])
    await tx.exec(`set local role ${role}`)
    return tx.query(sql)
  })
}

before(async () => {
  db = await PGlite.create({ extensions: { vector } })
  await db.exec(SUPABASE_STUBS)
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort()) {
    await db.exec(readFileSync(join(MIGRATIONS, file), 'utf8'))
  }
  await db.exec(`insert into auth.users (id) values ('${ALICE}'), ('${BOB}')`)
  await db.exec(`
    insert into public.projects (id, user_id, name, github_repo)
      values ('10000000-0000-0000-0000-000000000001', '${ALICE}', 'Alice app', 'alice/app');
    insert into public.timeline_events (project_id, kind, actor, summary)
      values ('10000000-0000-0000-0000-000000000001', 'note', 'user', 'started');
    insert into public.provider_keys (user_id, provider, ciphertext, last_four)
      values ('${ALICE}', 'openai', '\\x00', 'abcd');
  `)
})

describe('row-level security', () => {
  it('creates a free profile for each new user', async () => {
    const { rows } = await db.query(`select plan from public.profiles order by id`)
    assert.deepEqual(rows, [{ plan: 'free' }, { plan: 'free' }])
  })

  it('lets a user read their own project and timeline', async () => {
    assert.equal((await as('authenticated', ALICE, 'select * from public.projects')).rows.length, 1)
    assert.equal(
      (await as('authenticated', ALICE, 'select * from public.timeline_events')).rows.length,
      1,
    )
  })

  it("hides another user's project and timeline", async () => {
    assert.equal((await as('authenticated', BOB, 'select * from public.projects')).rows.length, 0)
    assert.equal(
      (await as('authenticated', BOB, 'select * from public.timeline_events')).rows.length,
      0,
    )
  })

  for (const table of [
    'profiles',
    'projects',
    'timeline_events',
    'brain_entries',
    'runs',
    'previews',
    'wings_findings',
    'provider_keys',
  ]) {
    it(`gives the anonymous role no access to ${table}`, async () => {
      await assert.rejects(as('anon', null, `select * from public.${table}`), /permission denied/)
    })
  }

  it('keeps provider keys server-only, even for their owner', async () => {
    await assert.rejects(
      as('authenticated', ALICE, 'select * from public.provider_keys'),
      /permission denied/,
    )
  })

  it('blocks client writes', async () => {
    await assert.rejects(
      as(
        'authenticated',
        ALICE,
        `insert into public.projects (user_id, name, github_repo) values ('${ALICE}', 'x', 'a/x')`,
      ),
      /permission denied/,
    )
  })
})
