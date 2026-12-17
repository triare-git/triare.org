// Row-level security: users only ever see their own rows, the anonymous role sees
// nothing, and clients can't write.
import { before, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { as, freshDatabase } from './helpers.mjs'

const ALICE = '00000000-0000-0000-0000-00000000000a'
const BOB = '00000000-0000-0000-0000-00000000000b'
const PROJECT = '10000000-0000-0000-0000-000000000001'
const RUN = '20000000-0000-0000-0000-000000000001'

const CLIENT_TABLES = [
  'profiles',
  'projects',
  'timeline_events',
  'brain_entries',
  'runs',
  'previews',
  'wings_findings',
]
const ALL_TABLES = [...CLIENT_TABLES, 'provider_keys']

let db

before(async () => {
  db = await freshDatabase()
  await db.exec(`
    insert into auth.users (id) values ('${ALICE}'), ('${BOB}');
    insert into public.projects (id, user_id, name, github_repo)
      values ('${PROJECT}', '${ALICE}', 'Alice app', 'alice/app');
    insert into public.runs (id, project_id, agent, prompt)
      values ('${RUN}', '${PROJECT}', 'codex', 'fix the login bug');
    insert into public.timeline_events (project_id, kind, actor, summary, run_id)
      values ('${PROJECT}', 'note', 'user', 'started', '${RUN}');
    insert into public.brain_entries (project_id, kind, content)
      values ('${PROJECT}', 'decision', 'Use Supabase auth');
    insert into public.previews (run_id, sandbox_id, url, expires_at)
      values ('${RUN}', 'sbx_1', 'https://preview.example', now() + interval '1 hour');
    insert into public.wings_findings (project_id, run_id, check_name, severity, title)
      values ('${PROJECT}', '${RUN}', 'rls', 'high', 'Table readable by anon');
    insert into public.provider_keys (user_id, provider, ciphertext, last_four)
      values ('${ALICE}', 'openai', '\\x00', 'abcd');
  `)
})

describe('row-level security', () => {
  it('creates a free profile for each new user', async () => {
    const { rows } = await db.query(`select plan from public.profiles order by id`)
    assert.deepEqual(rows, [{ plan: 'free' }, { plan: 'free' }])
  })

  for (const table of CLIENT_TABLES) {
    it(`lets the owner read their row in ${table}`, async () => {
      const { rows } = await as(db, 'authenticated', ALICE, `select * from public.${table}`)
      assert.equal(rows.length, 1)
    })

    it(`hides another user's row in ${table}`, async () => {
      const { rows } = await as(db, 'authenticated', BOB, `select * from public.${table}`)
      const own = table === 'profiles' ? 1 : 0 // Bob sees only his own profile
      assert.equal(rows.length, own)
    })

    it(`shows nothing in ${table} to a signed-in request with no user id`, async () => {
      const { rows } = await as(db, 'authenticated', null, `select * from public.${table}`)
      assert.equal(rows.length, 0)
    })
  }

  for (const table of ALL_TABLES) {
    it(`gives the anonymous role no access to ${table}`, async () => {
      await assert.rejects(as(db, 'anon', null, `select * from public.${table}`), /permission denied/)
    })

    for (const write of [`delete from public.${table}`, `update public.${table} set id = id`]) {
      it(`blocks the client write "${write.split(' ')[0]}" on ${table}`, async () => {
        await assert.rejects(as(db, 'authenticated', ALICE, write), /permission denied/)
      })
    }
  }

  it('keeps provider keys server-only, even for their owner', async () => {
    await assert.rejects(
      as(db, 'authenticated', ALICE, 'select * from public.provider_keys'),
      /permission denied/,
    )
  })

  it('blocks client inserts', async () => {
    await assert.rejects(
      as(
        db,
        'authenticated',
        ALICE,
        `insert into public.projects (user_id, name, github_repo) values ('${ALICE}', 'x', 'a/x')`,
      ),
      /permission denied/,
    )
  })

  it('does not let a user call the ownership helper for someone else', async () => {
    const { rows } = await as(
      db,
      'authenticated',
      BOB,
      `select public.owns_project('${PROJECT}') as owns`,
    )
    assert.deepEqual(rows, [{ owns: false }])
  })

  it('does not let anon call the ownership helper', async () => {
    await assert.rejects(
      as(db, 'anon', null, `select public.owns_project('${PROJECT}')`),
      /permission denied/,
    )
  })
})
