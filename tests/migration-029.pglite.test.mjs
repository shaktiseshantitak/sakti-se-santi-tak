// Runs migration 029 on a real Postgres engine (in-process). Setup once: npm i --no-save @electric-sql/pglite
// then: node tests/migration-029.pglite.test.mjs
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;
  GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
  CREATE TABLE public.orders(id int); CREATE TABLE public.my_future_table(id int); CREATE TABLE public.user_roles(user_id int, role text);
  CREATE VIEW public.some_view AS SELECT 1 AS x;
`);
const sql = fs.readFileSync(new URL('../supabase/migrations/029_backup_table_list.sql', import.meta.url), 'utf8');
await db.exec(sql); await db.exec(sql); // re-running is safe
let pass = 0, fail = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
await t('service_role gets every table name (including ones created later)', async () => {
  await db.exec('SET ROLE service_role');
  const r = await db.query('SELECT public.list_backup_tables() AS t'); await db.exec('RESET ROLE');
  const names = r.rows[0].t;
  for (const n of ['orders', 'my_future_table', 'user_roles']) if (!names.includes(n)) throw new Error('missing ' + n);
  if (names.includes('some_view')) throw new Error('a view was listed');
});
await t('names only — sorted', async () => {
  await db.exec('SET ROLE service_role');
  const r = await db.query('SELECT public.list_backup_tables() AS t'); await db.exec('RESET ROLE');
  const names = r.rows[0].t; if (JSON.stringify(names) !== JSON.stringify([...names].sort())) throw new Error('not sorted');
});
for (const role of ['anon', 'authenticated']) {
  await t(`${role} CANNOT call it (visitors/customers cannot list tables)`, async () => {
    await db.exec(`SET ROLE ${role}`);
    try { await db.query('SELECT public.list_backup_tables()'); } catch (e) { await db.exec('RESET ROLE'); if (!e.message.includes('permission denied')) throw e; return; }
    await db.exec('RESET ROLE'); throw new Error('allowed!');
  });
}
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
