// Data rules the database enforces on its own, even for the service role.
import { before, beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { freshDatabase } from './helpers.mjs'

const USER = '00000000-0000-0000-0000-0000000000c1'
const PROJECT = '30000000-0000-0000-0000-000000000001'

let db

before(async () => {
  db = await freshDatabase()
})

beforeEach(async () => {
  await db.exec(`
    delete from auth.users;
    insert into auth.users (id) values ('${USER}');
    insert into public.projects (id, user_id, name, github_repo)
      values ('${PROJECT}', '${USER}', 'App', 'me/app');
  `)
})

const rejects = (sql, pattern = /violates/) => assert.rejects(db.exec(sql), pattern)

describe('constraints', () => {
  it('starts a project at the idea stage, unchecked by Wings, on Codex', async () => {
    const { rows } = await db.query(`select stage, wings_status, agent from public.projects`)
    assert.deepEqual(rows, [{ stage: 'idea', wings_status: 'unchecked', agent: 'codex' }])
  })

  it('rejects an unknown project stage', () =>
    rejects(`update public.projects set stage = 'shipped'`))

  it('rejects an unknown agent', () => rejects(`update public.projects set agent = 'gemini'`))

  it('rejects the same repo twice for one user', () =>
    rejects(
      `insert into public.projects (user_id, name, github_repo) values ('${USER}', 'Again', 'me/app')`,
    ))

  it('rejects a provider key without exactly four last digits', () =>
    rejects(
      `insert into public.provider_keys (user_id, provider, ciphertext, last_four)
       values ('${USER}', 'openai', '\\x00', 'abc')`,
    ))

  it('rejects a provider other than OpenAI or Anthropic', () =>
    rejects(
      `insert into public.provider_keys (user_id, provider, ciphertext, last_four)
       values ('${USER}', 'google', '\\x00', 'abcd')`,
    ))

  it('rejects negative sandbox time', () =>
    rejects(`update public.profiles set sandbox_seconds_used_this_month = -1`))

  it('rejects an unknown Wings severity', () =>
    rejects(
      `insert into public.wings_findings (project_id, check_name, severity, title)
       values ('${PROJECT}', 'rls', 'urgent', 'x')`,
    ))

  it('rejects a brain embedding of the wrong size', () =>
    rejects(
      `insert into public.brain_entries (project_id, kind, content, embedding)
       values ('${PROJECT}', 'summary', 'x', '[1,2,3]')`,
      /dimensions/,
    ))

  it("removes all of a user's data when the user is deleted", async () => {
    await db.exec(`
      insert into public.runs (project_id, agent, prompt) values ('${PROJECT}', 'codex', 'x');
      insert into public.provider_keys (user_id, provider, ciphertext, last_four)
        values ('${USER}', 'anthropic', '\\x00', 'wxyz');
      delete from auth.users where id = '${USER}';`)
    for (const table of ['profiles', 'projects', 'runs', 'provider_keys']) {
      const { rows } = await db.query(`select count(*)::int as n from public.${table}`)
      assert.deepEqual(rows, [{ n: 0 }], table)
    }
  })

  it('keeps timeline history when a run is deleted', async () => {
    await db.exec(`
      insert into public.runs (id, project_id, agent, prompt)
        values ('40000000-0000-0000-0000-000000000001', '${PROJECT}', 'codex', 'x');
      insert into public.timeline_events (project_id, kind, actor, summary, run_id)
        values ('${PROJECT}', 'change', 'agent', 'fixed', '40000000-0000-0000-0000-000000000001');
      delete from public.runs;`)
    const { rows } = await db.query(`select run_id from public.timeline_events`)
    assert.deepEqual(rows, [{ run_id: null }])
  })
})
