// Rules every table and function must follow. These read the catalog, so a table or
// function added by a later migration is checked without touching this file.
import { before, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { freshDatabase } from './helpers.mjs'

let db

before(async () => {
  db = await freshDatabase()
})

describe('schema rules', () => {
  it('enables row-level security on every public table', async () => {
    const { rows } = await db.query(`
      select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity`)
    assert.deepEqual(rows, [])
  })

  it('gives the anonymous role no table privilege at all', async () => {
    const { rows } = await db.query(`
      select table_name, privilege_type from information_schema.role_table_grants
      where grantee = 'anon' and table_schema = 'public'`)
    assert.deepEqual(rows, [])
  })

  it('gives signed-in users read access only', async () => {
    const { rows } = await db.query(`
      select table_name, privilege_type from information_schema.role_table_grants
      where grantee = 'authenticated' and table_schema = 'public' and privilege_type <> 'SELECT'`)
    assert.deepEqual(rows, [])
  })

  it('has a read policy on every table signed-in users can read', async () => {
    const { rows } = await db.query(`
      select g.table_name from information_schema.role_table_grants g
      where g.grantee = 'authenticated' and g.table_schema = 'public'
        and not exists (
          select 1 from pg_policies p
          where p.schemaname = 'public' and p.tablename = g.table_name
            and p.cmd in ('SELECT', 'ALL') and 'authenticated' = any (p.roles))`)
    assert.deepEqual(rows, [])
  })

  it('never grants provider_keys to clients', async () => {
    const { rows } = await db.query(`
      select grantee from information_schema.role_table_grants
      where table_schema = 'public' and table_name = 'provider_keys'
        and grantee in ('anon', 'authenticated', 'public')`)
    assert.deepEqual(rows, [])
  })

  it('pins search_path on every security definer function', async () => {
    const { rows } = await db.query(`
      select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.prosecdef
        and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')`)
    assert.deepEqual(rows, [])
  })

  it('lets anon execute no public function', async () => {
    const { rows } = await db.query(`
      select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'EXECUTE')`)
    assert.deepEqual(rows, [])
  })

  it('names every migration with a 14-digit timestamp, in order', async () => {
    const { readdirSync } = await import('node:fs')
    const { join } = await import('node:path')
    const files = readdirSync(join(import.meta.dirname, '..', 'migrations'))
    for (const f of files) assert.match(f, /^\d{14}_[a-z0-9_]+\.sql$/)
    assert.deepEqual(files, [...files].sort())
  })
})
