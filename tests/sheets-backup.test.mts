// Google Sheets backup: EVERY table, in small steps, never a fake "success", clear reasons, secrets hidden.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  KNOWN_BACKUP_TABLES, BACKUP_PAGE_ROWS, BACKUP_MAX_TABS_PER_STEP, BackupError, getBackupPlan, runBackupStep,
  runBackupFinalize, runDailyBackup, objectsToRows, tabNameFor, makeBackupToken, verifyBackupToken, asciiJson,
} from '../src/lib/googleSheetsBackup.ts';

let n = 0;
const ok = async (name: string, fn: () => Promise<void> | void) => { await fn(); n++; console.log('  ✓', name); };
const read = (p: string) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

const SECRET = 'a'.repeat(40);
const ENV = { GOOGLE_APPS_SCRIPT_WEBHOOK_URL: 'https://script.google.com/macros/s/AKfy/exec', GOOGLE_APPS_SCRIPT_SHARED_SECRET: SECRET };

// ---- fake Supabase ---------------------------------------------------------
type Spec = any[] | 'error' | 'missing' | 'noid';
const mkRows = (count: number, extra: Record<string, any> = {}) => Array.from({ length: count }, (_, i) => ({ id: i + 1, v: 'row' + (i + 1), ...extra }));
const makeDb = (tables: Record<string, Spec>, rpc: string[] | null = null) => ({
  rpc: async (name: string) => (name === 'list_backup_tables' && rpc
    ? { data: rpc, error: null }
    : { data: null, error: { code: 'PGRST202', message: 'function public.list_backup_tables does not exist' } }),
  from: (table: string) => ({
    select: () => {
      let ordered = false;
      const b: any = {
        order: () => { ordered = true; return b; },
        range: async (from: number, to: number) => {
          const spec = tables[table];
          if (spec === undefined || spec === 'missing') return { data: null, error: { code: '42P01', message: `relation "${table}" does not exist` } };
          if (spec === 'error') return { data: null, error: { code: 'XX000', message: 'boom' } };
          if (spec === 'noid' && ordered) return { data: null, error: { code: '42703', message: 'column "id" does not exist' } };
          const rows = spec === 'noid' ? mkRows(3) : spec;
          return { data: rows.slice(from, to + 1), error: null };
        },
      };
      return b;
    },
  }),
});
const allKnown = (rowsEach = 2): Record<string, Spec> => Object.fromEntries(KNOWN_BACKUP_TABLES.map(t => [t.table, mkRows(rowsEach)]));

// ---- fake Apps Script (mirrors docs/guides/google-sheets-backup/Code.gs behaviour) ---------------------
const script = (mode: 'ok' | 'html' | 'rejected' | 'http500' | 'tabfail' | 'timeout' | 'network' | 'old' | 'altered' = 'ok') => {
  const calls: { tabs: any[]; sigOk: boolean; raw: string }[] = [];
  const sheets = new Map<string, any[][]>();
  const impl = (async (_url: string, init: any) => {
    if (mode === 'network') throw new Error('ECONNRESET');
    if (mode === 'timeout') { const e: any = new Error('aborted'); e.name = 'AbortError'; throw e; }
    const reply = (status: number, text: string) => ({ ok: status < 400, status, text: async () => text }) as any;
    const body = JSON.parse(init.body);
    // an OLD (version 2) script expects {tabs, signature}: it cannot verify the new request and answers "rejected" with no version
    if (mode === 'old') return reply(200, JSON.stringify({ status: 'rejected', reason: 'bad signature' }));
    const payload: string = body.payload;
    const sigOk = typeof payload === 'string' && body.signature === crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
    const tabs = sigOk ? JSON.parse(payload) : [];
    calls.push({ tabs, sigOk, raw: init.body });
    if (mode === 'html') return reply(200, '<!DOCTYPE html><html><title>Sign in - Google Accounts</title>');
    if (mode === 'http500') return reply(500, 'Server error');
    if (mode === 'altered') return reply(200, JSON.stringify({ status: 'rejected', version: 3, reason: 'bad signature', payloadLength: (payload?.length ?? 0) - 5 }));
    if (mode === 'rejected' || !sigOk) return reply(200, JSON.stringify({ status: 'rejected', version: 3, reason: 'bad signature', payloadLength: payload?.length ?? -1 }));
    const failed: string[] = [];
    for (const t of tabs) {
      if (mode === 'tabfail' && t.tab === 'Books') { failed.push('Books: Exception: secret internal text'); continue; }
      sheets.set(t.tab, t.mode === 'append' ? [...(sheets.get(t.tab) || []), ...t.rows] : [...t.rows]);
    }
    return reply(200, JSON.stringify({ status: 'ok', version: 3, failed }));
  }) as any;
  return { calls, sheets, impl };
};
const code = async (p: Promise<any>) => { try { await p; } catch (e: any) { assert.ok(e instanceof BackupError, String(e?.stack || e)); return e as BackupError; } assert.fail('expected a BackupError'); };
const writtenTabs = (s: ReturnType<typeof script>) => new Set(s.calls.flatMap(c => c.tabs.map((t: any) => t.tab)));

// ============================ WHICH TABLES ============================
await ok('EVERY table created by schema.sql + all migrations is in the built-in list (a new migration that adds a table fails here until listed)', () => {
  const root = new URL('../supabase', import.meta.url).pathname;
  const files = [path.join(root, 'schema.sql'), ...fs.readdirSync(path.join(root, 'migrations')).filter(f => f.endsWith('.sql')).map(f => path.join(root, 'migrations', f))];
  const found = new Set<string>();
  for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?"?([a-z_0-9]+)"?/gi)) found.add(m[1]);
  const listed = new Set(KNOWN_BACKUP_TABLES.map(t => t.table));
  assert.deepEqual([...found].filter(t => !listed.has(t)), [], 'tables missing from the backup list');
  assert.ok(found.size >= 33);
  assert.equal(new Set(KNOWN_BACKUP_TABLES.map(t => t.tab)).size, KNOWN_BACKUP_TABLES.length); // tab names are unique
});
await ok('without migration 029 the 33 known tables are backed up; ones that do not exist yet are skipped (not failures)', async () => {
  const s = script();
  const spec = allKnown(); delete spec.newsletter_subscribers;
  const results = await runDailyBackup(makeDb(spec), { env: ENV, fetchImpl: s.impl });
  assert.equal(results.length, KNOWN_BACKUP_TABLES.length - 1);
  assert.ok(s.calls.every(c => c.tabs.length <= BACKUP_MAX_TABS_PER_STEP));
  const log = s.sheets.get('Backup Log')!;
  assert.ok(JSON.stringify(log).includes('SKIPPED'));
  assert.ok(s.sheets.has('Orders') && s.sheets.has('Admin MFA Config') && s.sheets.has('API Rate Limits'));
});
await ok('with migration 029 a BRAND-NEW table is discovered and backed up automatically', async () => {
  const s = script();
  const live = [...KNOWN_BACKUP_TABLES.map(t => t.table), 'brand_new_table'];
  const spec = { ...allKnown(), brand_new_table: mkRows(4) };
  const plan = await getBackupPlan(makeDb(spec, live));
  assert.equal(plan.dynamic, true);
  assert.ok(plan.tables.some(t => t.table === 'brand_new_table' && t.tab === 'Brand New Table'));
  await runDailyBackup(makeDb(spec, live), { env: ENV, fetchImpl: s.impl });
  assert.equal(s.sheets.get('Brand New Table')!.length, 5);
});
await ok('with migration 029 tables that do not exist in this database are not listed at all', async () => {
  const plan = await getBackupPlan(makeDb({}, ['orders', 'books']));
  assert.deepEqual(plan.tables.map(t => t.table), ['orders', 'books']);
});
await ok('unsafe/odd table names from the database are ignored; tab names are clean and unique', async () => {
  const plan = await getBackupPlan(makeDb({}, ['orders', 'Robert"); DROP TABLE x;--', 'a/b', 'backup_log', 'x'.repeat(80)]));
  assert.ok(!plan.tables.some(t => /[";\/]/.test(t.table)));
  assert.equal(tabNameFor('my_new_table'), 'My New Table');
  assert.equal(new Set(plan.tables.map(t => t.tab)).size, plan.tables.length);
  assert.ok(!plan.tables.some(t => t.tab === 'Backup Log'));
});

// ============================ BIG TABLES ============================
await ok('a table of 2,500 rows is written COMPLETELY, in order, in chunks (first replaces, the rest append)', async () => {
  const s = script();
  const spec = { ...allKnown(), orders: mkRows(2500) };
  const results = await runDailyBackup(makeDb(spec), { env: ENV, fetchImpl: s.impl });
  const sheet = s.sheets.get('Orders')!;
  assert.equal(sheet.length, 2501); // header + 2500
  assert.deepEqual(sheet[1].slice(0, 2), [1, 'row1']); assert.deepEqual(sheet[2500].slice(0, 2), [2500, 'row2500']);
  assert.equal(new Set(sheet.slice(1).map(r => r[0])).size, 2500); // no duplicate / missing rows
  assert.equal(results.find(r => r.tab === 'Orders')!.rows, 2500);
  const chunks = s.calls.flatMap(c => c.tabs).filter((t: any) => t.tab === 'Orders');
  assert.equal(chunks.length, 3); assert.equal(chunks[0].mode, undefined); assert.equal(chunks[1].mode, 'append'); assert.equal(chunks[2].mode, 'append');
  assert.ok(JSON.stringify(s.sheets.get('Backup Log')).includes('2500'));
});
await ok('a table of exactly one page (1000 rows) and a 1001-row table are both complete', async () => {
  for (const count of [BACKUP_PAGE_ROWS, BACKUP_PAGE_ROWS + 1]) {
    const s = script();
    await runDailyBackup(makeDb({ ...allKnown(), orders: mkRows(count) }), { env: ENV, fetchImpl: s.impl });
    assert.equal(s.sheets.get('Orders')!.length, count + 1, `count ${count}`);
  }
});
await ok('an OLD script (version < 3) is detected and explained — never reported as "wrong secret", never silent', async () => {
  const e = await code(runDailyBackup(makeDb(allKnown()), { env: ENV, fetchImpl: script('old').impl }));
  assert.equal(e.code, 'SCRIPT_OLD'); assert.ok(e.message.includes('New version') && e.message.includes('version 3'));
});
await ok('a table without an "id" column is still read completely', async () => {
  const s = script();
  await runDailyBackup(makeDb({ ...allKnown(), user_roles: 'noid' }), { env: ENV, fetchImpl: s.impl });
  assert.equal(s.sheets.get('User Roles')!.length, 4);
});

// ============================ SECURITY / SAFETY ============================
await ok('secret-looking columns are written as [hidden]; ordinary ones (even "footprint") are not', () => {
  const rows = objectsToRows([{ id: 1, password_hash: 'x1', session_token: 'x2', otp_code: '123', api_key: 'k', footprint: 'ok', name: 'Ram', secret: 's' }]);
  assert.deepEqual(rows[0], ['id', 'password_hash', 'session_token', 'otp_code', 'api_key', 'footprint', 'name', 'secret']);
  assert.deepEqual(rows[1], [1, '[hidden]', '[hidden]', '[hidden]', '[hidden]', 'ok', 'Ram', '[hidden]']);
});
await ok('oversized cells are cut so one huge field cannot break a tab', () => {
  const cell = objectsToRows([{ id: 1, big: { x: 'y'.repeat(60000) } }])[1][1] as string;
  assert.ok(cell.length < 46000 && cell.endsWith('...[truncated]'));
});
await ok('every request is signed correctly (the real script would accept it)', async () => {
  const s = script(); await runDailyBackup(makeDb(allKnown()), { env: ENV, fetchImpl: s.impl });
  assert.ok(s.calls.length > 5 && s.calls.every(c => c.sigOk));
});
await ok('Google answering with a LOGIN PAGE is an error, not a "successful backup"', async () => {
  const e = await code(runBackupStep(makeDb(allKnown()), { t: 0, o: 0 }, { env: ENV, fetchImpl: script('html').impl }));
  assert.equal(e.code, 'NOT_JSON'); assert.ok(e.message.includes('/exec') && e.message.includes('Anyone'));
});
await ok('HINDI / emoji / quotes / newlines / big numbers in the data can NOT break the signature (the reported "signature not verified" bug)', async () => {
  const nasty = { id: 1, title: 'शक्ति से शांति तक — गायत्री एवं दुर्गा मंत्र', note: 'emoji 🙏🕉️ "quoted" \\ back\\slash\nnew line\ttab', url: 'https://x.com/a?b=1&c=<d>', big: 12345678901234567890, tiny: 5e-7, lone: 'x\ud83dy', sep: 'a\u2028b\u2029c', empty: '', zero: 0 };
  const s = script();
  const r = await runBackupStep(makeDb({ ...allKnown(), orders: [nasty] }), { t: 0, o: 0 }, { env: ENV, fetchImpl: s.impl });
  assert.equal(r.failed.length, 0); assert.ok(s.calls.length === 1 && s.calls[0].sigOk);
  assert.equal(s.sheets.get('Orders')![1][1], 'शक्ति से शांति तक — गायत्री एवं दुर्गा मंत्र'); // Hindi arrives intact
  assert.ok(String(s.sheets.get('Orders')![1][2]).includes('🙏🕉️'));
});
await ok('the request sent to Google is PURE ASCII (no character-encoding problem is possible), and asciiJson round-trips everything', () => {
  const v = { a: 'शक्ति 🙏', b: ['x\ud83dy', 'é', '\u007f', 'plain'], c: { d: 'a\u2028b' } };
  const txt = asciiJson(v);
  assert.ok(/^[\x00-\x7f]*$/.test(txt) && !/[\u0080-\uffff]/.test(txt));
  assert.deepEqual(JSON.parse(txt), v);
});
await ok('even if Google decoded the request with the WRONG character set the signature still verifies (worst case simulated)', async () => {
  const s = script();
  await runBackupStep(makeDb({ ...allKnown(), orders: [{ id: 1, name: 'राम 🙏' }] }), { t: 0, o: 0 }, { env: ENV, fetchImpl: s.impl });
  const raw = s.calls[0].raw;
  assert.equal(Buffer.from(raw, 'utf8').toString('latin1'), raw, 'body must be identical under UTF-8 and Latin-1 decoding');
});
await ok('data cut/changed on the way is reported as PAYLOAD_ALTERED (not a misleading "wrong secret")', async () => {
  const e = await code(runBackupStep(makeDb(allKnown()), { t: 0, o: 0 }, { env: ENV, fetchImpl: script('altered').impl }));
  assert.equal(e.code, 'PAYLOAD_ALTERED');
});
await ok('a secret with spaces around it is trimmed; a Hindi/emoji/space-in-the-middle secret is refused with the reason', async () => {
  const s = script();
  await runBackupStep(makeDb(allKnown()), { t: 0, o: 0 }, { env: { ...ENV, GOOGLE_APPS_SCRIPT_SHARED_SECRET: '  ' + SECRET + '\n' }, fetchImpl: s.impl });
  assert.ok(s.calls[0].sigOk);
  for (const bad of ['गुप्त'.repeat(10), 'has space inside secret', 'emoji🙏secret']) {
    const e = await code(runBackupStep(makeDb(allKnown()), { t: 0, o: 0 }, { env: { ...ENV, GOOGLE_APPS_SCRIPT_SHARED_SECRET: bad }, fetchImpl: s.impl }));
    assert.equal(e.code, 'SECRET_INVALID');
  }
});
await ok('wrong secret / missing settings / http / timeout / network are all told apart with the fix in the message', async () => {
  const run = (env: any, mode: any) => code(runBackupStep(makeDb(allKnown()), { t: 0, o: 0 }, { env, fetchImpl: script(mode).impl }));
  assert.equal((await run({ ...ENV, GOOGLE_APPS_SCRIPT_SHARED_SECRET: 'z'.repeat(40) }, 'ok')).code, 'SIGNATURE_REJECTED');
  assert.equal((await run({}, 'ok')).code, 'NOT_CONFIGURED');
  assert.equal((await run({ GOOGLE_APPS_SCRIPT_WEBHOOK_URL: 'x' }, 'ok')).code, 'SECRET_MISSING');
  assert.equal((await run(ENV, 'http500')).code, 'HTTP_ERROR');
  assert.equal((await run(ENV, 'timeout')).code, 'TIMEOUT');
  assert.equal((await run(ENV, 'network')).code, 'NETWORK');
});
await ok('a tab the sheet could not write is reported by NAME and raw Google text is never exposed', async () => {
  const e = await code(runDailyBackup(makeDb(allKnown()), { env: ENV, fetchImpl: script('tabfail').impl }));
  assert.equal(e.code, 'TAB_WRITE_FAILED'); assert.ok(e.tabs.includes('Books')); assert.ok(!e.message.includes('secret internal text'));
});
await ok('a table that cannot be read is a failure but does not stop the other tabs', async () => {
  const s = script();
  const e = await code(runDailyBackup(makeDb({ ...allKnown(), orders: 'error' }), { env: ENV, fetchImpl: s.impl }));
  assert.equal(e.code, 'TAB_READ_FAILED'); assert.deepEqual(e.tabs, ['Orders']);
  assert.ok(writtenTabs(s).has('Books'));
});
await ok('finalize only writes allowed tab names with numeric counts (admin input is not trusted)', async () => {
  const s = script();
  await runBackupFinalize([{ tab: 'Orders', rows: 5 }, { tab: 'Orders', rows: 7 }, { tab: 'Evil Tab', rows: 1 }, { tab: 'Books', rows: Number.NaN }] as any, [], { env: ENV, fetchImpl: s.impl });
  const log = JSON.stringify(s.sheets.get('Backup Log'));
  assert.ok(log.includes('12') && !log.includes('Evil Tab') && !log.includes('"Books"'));
});
await ok('background-job token: valid this hour, rejects tampering / other secrets / old tokens', () => {
  const now = new Date('2026-10-19T20:05:00Z'); const t = makeBackupToken(SECRET, now);
  assert.equal(verifyBackupToken(SECRET, t, now), true);
  assert.equal(verifyBackupToken(SECRET, t, new Date('2026-10-19T23:00:00Z')), false);
  assert.equal(verifyBackupToken('b'.repeat(40), t, now), false);
  assert.equal(verifyBackupToken(SECRET, t.slice(0, -1) + '0', now), false);
  assert.equal(verifyBackupToken(SECRET, undefined, now), false);
});

// ============================ WIRING / FILES ============================
await ok('server step route is admin-only, validates input and returns only fixed hints', () => {
  const srv = read('../server/index.ts');
  const i = srv.indexOf("app.post('/api/admin/backup-step'");
  const body = srv.slice(i, i + 4200);
  assert.ok(i > 0 && body.includes('requireAdmin(req, res)') && body.includes('runBackupStep') && body.includes('getBackupPlan'));
  assert.ok(body.includes('Number.isInteger(t)') && body.includes('instanceof BackupError') && !body.includes('err.stack'));
});
await ok('the nightly job starts a 15-minute background function that verifies a token', () => {
  const d = read('../netlify/functions/daily-backup.ts'); const bg = read('../netlify/functions/daily-backup-background.ts');
  assert.ok(d.includes('daily-backup-background') && d.includes('x-backup-token'));
  assert.ok(bg.includes('verifyBackupToken') && bg.includes('401'));
});
await ok('migration 029 exists and is locked to service_role', () => {
  const m = read('../supabase/migrations/029_backup_table_list.sql');
  assert.ok(m.includes('REVOKE ALL ON FUNCTION public.list_backup_tables() FROM PUBLIC, anon, authenticated') && m.includes('TO service_role'));
});
await ok('the setup guide embeds EXACTLY the script file (no drift) and the script is safe', () => {
  const gs = read('../docs/guides/google-sheets-backup/Code.gs').trimEnd();
  const md = read('../docs/guides/GOOGLE_SHEET_BACKUP_SETUP.md');
  assert.ok(md.includes(gs), 'setup guide and Code.gs differ');
  assert.ok(gs.includes('REPLACE_WITH_YOUR_OWN_LONG_RANDOM_SECRET') && gs.includes('SCRIPT_VERSION = 3') && gs.includes("t.mode === 'append'") && gs.includes('ensureSize'));
});
await ok('the REAL Code.gs, run in a sandbox with a fake Google Sheet, verifies the signature for Hindi/emoji data and writes big tabs — driven by the real library code', async () => {
  const src = read('../docs/guides/google-sheets-backup/Code.gs').replace("'REPLACE_WITH_YOUR_OWN_LONG_RANDOM_SECRET'", `'${SECRET}'`);
  const sheets = new Map<string, any>();
  const mk = (name: string) => ({ name, maxRows: 1000, maxCols: 26, grid: [] as any[][],
    getMaxRows() { return this.maxRows; }, getMaxColumns() { return this.maxCols; },
    insertRowsAfter(_a: number, k: number) { this.maxRows += k; }, insertColumnsAfter(_a: number, k: number) { this.maxCols += k; },
    getLastRow() { let l = 0; this.grid.forEach((r, i) => { if (r) l = i + 1; }); return l; }, clearContents() { this.grid = []; },
    getRange(r: number, c: number, nr: number, nc: number) {
      if (r + nr - 1 > this.maxRows || c + nc - 1 > this.maxCols) throw new Error('outside the dimensions of the sheet');
      return { setValues: (vals: any[][]) => vals.forEach((row, i) => { this.grid[r - 1 + i] = row.slice(0, nc); }) };
    } });
  const ss = { getSheetByName: (nme: string) => sheets.get(nme) || null, insertSheet: (nme: string) => { const x = mk(nme); sheets.set(nme, x); return x; } };
  const ctx: any = { JSON, Math, Object, Array, String, Number, Error, RegExp,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, flush() {} },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (tx: string) => ({ text: tx, setMimeType() { return this; } }) },
    Utilities: { computeHmacSha256Signature: (m: string, s: string) => [...crypto.createHmac('sha256', s).update(m, 'utf8').digest()].map(b => (b > 127 ? b - 256 : b)) } };
  vm.createContext(ctx); vm.runInContext(src, ctx);
  assert.equal(JSON.parse(ctx.doGet().text).version, 3);
  // fetch implementation = the real Apps Script doPost, receiving the body as the WRONG charset (Latin-1) to prove independence
  const fetchImpl = (async (_u: string, init: any) => {
    const asLatin1 = Buffer.from(init.body, 'utf8').toString('latin1');
    const text = ctx.doPost({ postData: { contents: asLatin1 } }).text;
    return { ok: true, status: 200, text: async () => text } as any;
  }) as any;
  const hindi = mkRows(2500).map((r, i) => ({ ...r, name: `शक्ति से शांति तक ${i} 🙏`, note: 'He said "hi"\nok' }));
  const results = await runDailyBackup(makeDb({ ...allKnown(), books: hindi }), { env: ENV, fetchImpl });
  assert.equal(results.find(r => r.tab === 'Books')!.rows, 2500);
  const books = sheets.get('Books').grid;
  assert.equal(books.length, 2501);
  assert.equal(books[1][2], 'शक्ति से शांति तक 0 🙏'); assert.equal(books[2500][2], 'शक्ति से शांति तक 2499 🙏');
  assert.ok(sheets.has('Backup Log') && sheets.has('Orders'));
  // a wrong secret in the script is rejected (and reported as such, not as an old script)
  const bad = makeDb(allKnown());
  const ctx2: any = { ...ctx }; vm.createContext(ctx2); vm.runInContext(src.replace(SECRET, 'z'.repeat(40)), ctx2);
  const badFetch = (async (_u: string, init: any) => ({ ok: true, status: 200, text: async () => ctx2.doPost({ postData: { contents: init.body } }).text })) as any;
  assert.equal((await code(runDailyBackup(bad, { env: ENV, fetchImpl: badFetch }))).code, 'SIGNATURE_REJECTED');
});
console.log(`\n${n} checks passed`);
