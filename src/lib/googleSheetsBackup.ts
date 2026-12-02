// Google Sheets backup integration. The Sheet itself holds a small Google Apps Script "Web App"
// (docs/guides/google-sheets-backup/Code.gs — paste it once into Extensions -> Apps Script).
// No Google Cloud project, service account or private key is needed: this server signs each
// request with a shared secret and posts the data to that one Web App link.
//
// WHAT IS BACKED UP: EVERY table in the Supabase "public" schema (33 known ones below, and — once
// migration 029 is run — any table you create in future is discovered automatically).
// Columns whose name looks like a secret (password/secret/token/otp/hash/api key…) are written as
// "[hidden]" so authentication secrets never land in a spreadsheet. Photos/files in Supabase
// Storage are not tables; the Sheet keeps their links.

import crypto from 'crypto';

// ---------------------------------------------------------------------------
// ERRORS — fixed, safe, human-readable hints (never raw upstream text)
// ---------------------------------------------------------------------------
export type BackupErrorCode =
  | 'NOT_CONFIGURED' | 'SECRET_MISSING' | 'SECRET_INVALID' | 'SIGNATURE_REJECTED' | 'PAYLOAD_ALTERED' | 'NOT_JSON' | 'SCRIPT_OLD'
  | 'HTTP_ERROR' | 'TIMEOUT' | 'NETWORK' | 'TAB_WRITE_FAILED' | 'TAB_READ_FAILED';

export const BACKUP_ERROR_HINTS: Record<BackupErrorCode, string> = {
  NOT_CONFIGURED: 'Netlify me GOOGLE_APPS_SCRIPT_WEBHOOK_URL set nahi hai. Backup guide (GOOGLE_SHEET_BACKUP_SETUP.md) ke Step 4 se link banakar Netlify environment variable me daalein, phir redeploy karein.',
  SECRET_MISSING: 'Netlify me GOOGLE_APPS_SCRIPT_SHARED_SECRET set nahi hai. Wahi lamba text daalein jo Apps Script ke SHARED_SECRET me likha hai.',
  SECRET_INVALID: 'Secret me sirf English akshar, number ya symbol rakhein (Hindi/emoji/space nahi). Naya secret banakar Apps Script me aur Netlify me bilkul wahi daalein.',
  SIGNATURE_REJECTED: 'Apps Script ka SHARED_SECRET aur Netlify ka GOOGLE_APPS_SCRIPT_SHARED_SECRET alag hain. Dono bilkul same karein (space ya extra akshar bhi nahi), phir script ko New version deploy karein.',
  PAYLOAD_ALTERED: 'Data Google tak poora/sahi nahi pahuncha (raste me badal gaya ya kat gaya). Dobara "Backup Now" dabayein; baar-baar aaye to mujhe ye code bhej dein.',
  NOT_JSON: 'Google ne sahi jawab nahi diya. Web App ka link /exec par khatam hona chahiye, aur Deploy me "Who has access = Anyone" hona chahiye. Script badli hai to: Deploy → Manage deployments → Edit → Version: New version → Deploy.',
  SCRIPT_OLD: 'Sheet me purana Apps Script chal raha hai (naya version 3 chahiye). Naya Code.gs paste karein, SHARED_SECRET dobara daalein, phir Deploy → Manage deployments → Edit → Version: New version → Deploy.',
  HTTP_ERROR: 'Google Apps Script ne error lautaya. Web App ko dobara Deploy karke naya link Netlify me daalein.',
  TIMEOUT: 'Google Sheet ne samay par jawab nahi diya. Thodi der baad "Backup Now" dobara dabayein.',
  NETWORK: 'Google se connection nahi ho paya. Internet/Netlify ki dikkat ho sakti hai — thodi der baad dobara koshish karein.',
  TAB_WRITE_FAILED: 'Ye tabs Google Sheet me save nahi hue (Sheet bhar gayi ho — limit 10 million cells — ya tab ka naam/permission ki dikkat).',
  TAB_READ_FAILED: 'Ye tabs database se padhe nahi ja sake (database ya permission ki dikkat).',
};

export class BackupError extends Error {
  code: BackupErrorCode;
  tabs: string[];
  constructor(code: BackupErrorCode, tabs: string[] = []) {
    super(BACKUP_ERROR_HINTS[code]);
    this.name = 'BackupError';
    this.code = code;
    this.tabs = tabs;
  }
}

// ---------------------------------------------------------------------------
// WHICH TABLES
// ---------------------------------------------------------------------------
export interface BackupTable { table: string; tab: string }

/** Every table that the project's migrations create (kept so the backup works even before migration 029). */
export const KNOWN_BACKUP_TABLES: BackupTable[] = [
  { table: 'orders', tab: 'Orders' },
  { table: 'order_items', tab: 'Order Items' },
  { table: 'order_status_history', tab: 'Order Status History' },
  { table: 'payments', tab: 'Payments' },
  { table: 'payment_events', tab: 'Payment Events' },
  { table: 'books', tab: 'Books' },
  { table: 'book_variants', tab: 'Book Variants' },
  { table: 'categories', tab: 'Categories' },
  { table: 'authors', tab: 'Authors' },
  { table: 'coupons', tab: 'Coupons' },
  { table: 'reviews', tab: 'Reviews' },
  { table: 'blogs', tab: 'Blogs' },
  { table: 'gallery', tab: 'Gallery' },
  { table: 'faqs', tab: 'FAQs' },
  { table: 'testimonials', tab: 'Testimonials' },
  { table: 'videos', tab: 'Videos' },
  { table: 'events', tab: 'Events' },
  { table: 'inventory_movements', tab: 'Inventory Movements' },
  { table: 'contact_messages', tab: 'Contact Messages' },
  { table: 'manual_customer_contacts', tab: 'Manual Customer Contacts' },
  { table: 'profiles', tab: 'Profiles' },
  { table: 'user_roles', tab: 'User Roles' },
  { table: 'wishlists', tab: 'Wishlists' },
  { table: 'site_settings', tab: 'Site Settings' },
  { table: 'audit_logs', tab: 'Audit Logs' },
  { table: 'affiliate_accounts', tab: 'Affiliate Accounts' },
  { table: 'affiliate_clicks', tab: 'Affiliate Clicks' },
  { table: 'affiliate_wallet_ledger', tab: 'Affiliate Ledger' },
  { table: 'affiliate_withdrawals', tab: 'Affiliate Withdrawals' },
  { table: 'newsletter_subscribers', tab: 'Newsletter Subscribers' },
  { table: 'api_rate_limits', tab: 'API Rate Limits' },
  { table: 'admin_mfa_sessions', tab: 'Admin MFA Sessions' },
  { table: 'admin_mfa_config', tab: 'Admin MFA Config' },
];

const SAFE_TABLE = /^[a-z_][a-z0-9_]{0,62}$/;
export const isSafeTableName = (t: string) => SAFE_TABLE.test(t);

/** "my_new_table" -> "My New Table" (Sheet tab names may not contain [ ] * ? : / \ and are max 100 chars). */
export const tabNameFor = (table: string): string =>
  table.split('_').filter(Boolean).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ').slice(0, 90) || 'Table';

export const MISSING_TABLE = Symbol('missing-table');

/**
 * The list of tables to back up. With migration 029 the database itself is asked (so NEW tables are
 * included automatically); without it the built-in list is used and tables that do not exist yet are skipped.
 */
export async function getBackupPlan(db: any): Promise<{ tables: BackupTable[]; dynamic: boolean }> {
  const known = new Map(KNOWN_BACKUP_TABLES.map(t => [t.table, t.tab]));
  let live: string[] | null = null;
  try {
    const { data, error } = await db.rpc('list_backup_tables');
    if (!error && Array.isArray(data)) live = data.map(String).filter(isSafeTableName);
  } catch { /* function not created yet (migration 029) */ }

  if (!live) return { tables: KNOWN_BACKUP_TABLES, dynamic: false };

  const liveSet = new Set(live);
  const used = new Set<string>(['Backup Log']);
  const unique = (name: string) => { let n = name, i = 2; while (used.has(n)) n = `${name} (${i++})`; used.add(n); return n; };
  const tables: BackupTable[] = [];
  for (const t of KNOWN_BACKUP_TABLES) if (liveSet.has(t.table)) tables.push({ table: t.table, tab: unique(t.tab) });
  for (const t of live.filter(x => !known.has(x)).sort()) tables.push({ table: t, tab: unique(tabNameFor(t)) });
  return { tables, dynamic: true };
}

// ---------------------------------------------------------------------------
// ROWS -> SHEET CELLS
// ---------------------------------------------------------------------------
const SECRET_COLUMN = /(^|_)(password|passwd|secret|token|otp|hash|apikey|api_key|private_key|service_role)(_|$)/i;
const MAX_CELL_LENGTH = 45000; // Google Sheets allows ~50,000 characters per cell

export function objectsToRows(records: Record<string, any>[], includeHeader = true): (string | number)[][] {
  if (records.length === 0) return includeHeader ? [['(no rows)']] : [];
  const headers = Object.keys(records[0]);
  const rows: (string | number)[][] = includeHeader ? [headers] : [];
  for (const rec of records) {
    rows.push(headers.map(h => {
      const v = rec[h];
      if (v === null || v === undefined) return '';
      if (SECRET_COLUMN.test(h)) return '[hidden]';
      const str = typeof v === 'object' ? JSON.stringify(v) : v;
      return typeof str === 'string' && str.length > MAX_CELL_LENGTH ? str.slice(0, MAX_CELL_LENGTH) + '...[truncated]' : str;
    }));
  }
  return rows;
}

export function getBackupWebhookUrl(): string | null {
  return process.env.GOOGLE_APPS_SCRIPT_WEBHOOK_URL || null;
}

// HMAC-SHA256 over the payload text: only someone who has the shared secret can write to the backup Sheet.
function signPayload(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload, 'utf8').digest('hex');
}

/**
 * JSON text that contains ONLY plain ASCII characters (every other character is written as \uXXXX).
 * The signed payload is sent as this one text and verified byte for byte by the script, so Hindi
 * text, emoji or odd characters can no longer make the signature "not verify" (the old way rebuilt the
 * text from parsed data on Google's side, which could come out different).
 */
export const asciiJson = (value: unknown): string =>
  JSON.stringify(value).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

const NO_ID_COLUMN = new Set<string>(); // tables that have no "id" column (read them unordered)

/** One page of a table. Ordered by id when the table has one, so pages never overlap. */
async function readPage(db: any, table: string, from: number, size: number): Promise<any[] | null | typeof MISSING_TABLE> {
  const tryRead = async (ordered: boolean) => {
    let q = db.from(table).select('*');
    if (ordered) q = q.order('id', { ascending: true });
    return q.range(from, from + size - 1);
  };
  let { data, error } = await tryRead(!NO_ID_COLUMN.has(table));
  if (error && !NO_ID_COLUMN.has(table) && (error.code === '42703' || /column .*id.* does not exist/i.test(error.message || ''))) {
    NO_ID_COLUMN.add(table);
    ({ data, error } = await tryRead(false));
  }
  if (error) {
    if (error.code === '42P01' || error.code === 'PGRST205' || /does not exist|Could not find the table/i.test(error.message || '')) return MISSING_TABLE;
    console.error(`[Backup] Failed reading ${table} at offset ${from}:`, error.message);
    return null;
  }
  return data || [];
}

// ---------------------------------------------------------------------------
// BACKUP IN SMALL STEPS
// Each request does a little work (a few small tables, OR one 1000-row page of a big table), so it
// always finishes inside Netlify's time limit. Big tables are written in chunks (first chunk replaces
// the tab, later chunks are appended). The admin screen loops the steps and shows progress; the
// nightly job runs the same steps inside a Netlify *background* function (15 minutes allowed).
// ---------------------------------------------------------------------------
export const BACKUP_PAGE_ROWS = 1000;
export const BACKUP_MAX_TABS_PER_STEP = 3;
export const BACKUP_MAX_BATCH_ROWS = 1500;
const WEBHOOK_TIMEOUT_MS = 25000;

export interface BackupDeps {
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}
export interface BackupPointer { t: number; o: number }
export interface TabResult { tab: string; rows: number }
export interface TabFailure { tab: string; stage: 'read' | 'write' }
export interface StepResult {
  results: TabResult[];
  failed: TabFailure[];
  skipped: string[];
  next: BackupPointer;
  total: number;
  done: boolean;
  dynamic: boolean;
}
interface PostTab { tab: string; rows: (string | number)[][]; mode?: 'append' }

/** Sends tabs to the Apps Script and validates the answer STRICTLY (a login page / HTML is NOT success). */
async function postTabs(tabs: PostTab[], deps: BackupDeps, needsV2 = false): Promise<TabFailure[]> {
  const env = deps.env ?? process.env;
  const webhookUrl = env.GOOGLE_APPS_SCRIPT_WEBHOOK_URL;
  if (!webhookUrl) throw new BackupError('NOT_CONFIGURED');
  const sharedSecret = (env.GOOGLE_APPS_SCRIPT_SHARED_SECRET || '').trim();
  if (!sharedSecret) throw new BackupError('SECRET_MISSING');
  if (!/^[\x21-\x7e]+$/.test(sharedSecret)) throw new BackupError('SECRET_INVALID');

  const payload = asciiJson(tabs);
  const signature = signPayload(payload, sharedSecret);
  const doFetch = deps.fetchImpl ?? fetch;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), WEBHOOK_TIMEOUT_MS) : null;

  let resp: Response;
  let text: string;
  try {
    resp = await doFetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload, signature }),
      redirect: 'follow',
      signal: ctrl?.signal,
    });
    text = await resp.text();
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new BackupError('TIMEOUT');
    throw new BackupError('NETWORK');
  } finally {
    if (timer) clearTimeout(timer);
  }

  if (!resp.ok) throw new BackupError('HTTP_ERROR');
  let parsed: any;
  try { parsed = JSON.parse(text); } catch { throw new BackupError('NOT_JSON'); }
  if (!parsed || typeof parsed !== 'object') throw new BackupError('NOT_JSON');
  if (parsed.status === 'rejected') {
    // an OLD script (version < 3) does not understand the new request and rejects it without a version
    if (!(Number(parsed.version) >= 3)) throw new BackupError('SCRIPT_OLD');
    // the script saw a different amount of data than we sent -> altered/cut in transit, not a wrong secret
    if (typeof parsed.payloadLength === 'number' && parsed.payloadLength !== payload.length) throw new BackupError('PAYLOAD_ALTERED');
    throw new BackupError('SIGNATURE_REJECTED');
  }
  // Only an explicit {status:'ok'} counts as success (a Google "sign in" page is NOT a backup).
  if (parsed.status !== 'ok') throw new BackupError('NOT_JSON');
  // Chunked big tables need script version 2 (the old script would overwrite instead of append).
  if (needsV2 && !(Number(parsed.version) >= 2)) throw new BackupError('SCRIPT_OLD');

  const failed: TabFailure[] = [];
  if (Array.isArray(parsed.failed)) {
    const names = new Set(tabs.map(t => t.tab));
    for (const f of parsed.failed) {
      const name = String(f).split(':')[0].trim();
      if (names.has(name)) failed.push({ tab: name, stage: 'write' });
    }
  }
  return failed;
}

/**
 * One backup step starting at pointer {t: table number, o: row offset}. Tab-level problems are reported
 * in `failed`; global problems (settings, Google, network) throw a BackupError.
 */
export async function runBackupStep(db: any, ptr: BackupPointer, deps: BackupDeps = {}): Promise<StepResult> {
  const plan = await getBackupPlan(db);
  const total = plan.tables.length;
  let t = Math.max(0, Math.floor(ptr.t) || 0);
  let o = Math.max(0, Math.floor(ptr.o) || 0);
  const results: TabResult[] = [];
  const failed: TabFailure[] = [];
  const skipped: string[] = [];
  const tabs: PostTab[] = [];
  let buffered = 0;
  let needsV2 = false;
  let chunkTableIndex = -1; // set when this step writes one chunk of a big table

  while (t < total) {
    const { table, tab } = plan.tables[t];
    const page = await readPage(db, table, o, BACKUP_PAGE_ROWS);
    if (page === MISSING_TABLE) { if (o === 0) skipped.push(tab); t++; o = 0; continue; }
    if (page === null) { failed.push({ tab, stage: 'read' }); t++; o = 0; continue; }
    if (o > 0 && page.length === 0) { t++; o = 0; continue; } // big table ended exactly on a page boundary

    const full = page.length === BACKUP_PAGE_ROWS; // there may be more rows after this page
    if (o === 0 && !full) {
      // a whole small table: bundle a few of them into one request
      if (tabs.length > 0 && buffered + page.length > BACKUP_MAX_BATCH_ROWS) break;
      tabs.push({ tab, rows: objectsToRows(page, true) });
      results.push({ tab, rows: page.length });
      buffered += page.length;
      t++; o = 0;
      if (tabs.length >= BACKUP_MAX_TABS_PER_STEP) break;
      continue;
    }
    // a big table (or a later chunk of one): flush the small tables first, handle it alone next step
    if (tabs.length > 0) break;
    tabs.push({ tab, rows: objectsToRows(page, o === 0), ...(o > 0 ? { mode: 'append' as const } : {}) });
    results.push({ tab, rows: page.length });
    needsV2 = full || o > 0;
    chunkTableIndex = t;
    o += page.length;
    if (!full) { t++; o = 0; }
    break;
  }

  if (tabs.length > 0) {
    const writeFailed = await postTabs(tabs, deps, needsV2);
    for (const f of writeFailed) {
      failed.push(f);
      const i = results.findIndex(r => r.tab === f.tab);
      if (i >= 0) results.splice(i, 1);
    }
    // a failed chunk would leave a gap — give up on the rest of that table instead
    if (chunkTableIndex >= 0 && writeFailed.some(f => f.tab === plan.tables[chunkTableIndex].tab)) { t = chunkTableIndex + 1; o = 0; }
  }
  return { results, failed, skipped, next: { t, o }, total, done: t >= total, dynamic: plan.dynamic };
}

/** Writes the "Backup Log" tab (what was saved, what failed, and when). */
export async function runBackupFinalize(
  results: TabResult[], failed: TabFailure[], deps: BackupDeps = {}, skipped: string[] = [], allowedTabs?: Set<string>,
): Promise<void> {
  const allowed = allowedTabs ?? new Set<string>(KNOWN_BACKUP_TABLES.map(t => t.tab));
  const ok = (name: string) => allowed.has(name);
  const when = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  // sum chunks of the same tab
  const sums = new Map<string, number>();
  for (const r of results) if (ok(r.tab) && Number.isFinite(r.rows)) sums.set(r.tab, (sums.get(r.tab) || 0) + Math.max(0, Math.floor(r.rows)));
  const saved = [...sums.entries()].map(([tab, rows]) => [tab, rows, when]);
  const bad = failed.filter(f => ok(f.tab)).map(f => [f.tab, f.stage === 'read' ? 'READ FAILED' : 'WRITE FAILED', when]);
  const skip = skipped.filter(ok).map(t => [t, 'SKIPPED (table not created yet)', when]);
  await postTabs([{ tab: 'Backup Log', rows: [['Tab', 'Row Count', 'Last Backup (IST)'], ...saved, ...bad, ...skip] }], deps);
}

/** Full backup (nightly background job and the legacy "backup-now" route). Throws a BackupError unless EVERY tab was saved. */
export async function runDailyBackup(db: any, deps: BackupDeps = {}): Promise<TabResult[]> {
  const sums = new Map<string, number>();
  const failed: TabFailure[] = [];
  const skipped: string[] = [];
  let ptr: BackupPointer = { t: 0, o: 0 };
  let allowed = new Set<string>();
  for (let guard = 0; guard < 20000; guard++) {
    const step = await runBackupStep(db, ptr, deps); // global problems throw immediately
    for (const r of step.results) sums.set(r.tab, (sums.get(r.tab) || 0) + r.rows);
    failed.push(...step.failed);
    skipped.push(...step.skipped);
    ptr = step.next;
    if (step.done) break;
  }
  allowed = new Set<string>((await getBackupPlan(db)).tables.map(t => t.tab));
  const results = [...sums.entries()].map(([tab, rows]) => ({ tab, rows }));
  await runBackupFinalize(results, failed, deps, skipped, allowed);
  if (failed.length > 0) {
    const writeTabs = failed.filter(f => f.stage === 'write').map(f => f.tab);
    const readTabs = failed.filter(f => f.stage === 'read').map(f => f.tab);
    throw new BackupError(writeTabs.length ? 'TAB_WRITE_FAILED' : 'TAB_READ_FAILED', [...writeTabs, ...readTabs]);
  }
  return results;
}

/** One-hour token so only our own scheduled function can start the background job. */
export const makeBackupToken = (secret: string, now: Date = new Date()): string =>
  crypto.createHmac('sha256', secret).update('daily-backup:' + now.toISOString().slice(0, 13)).digest('hex');

export const verifyBackupToken = (secret: string, token: string | undefined, now: Date = new Date()): boolean => {
  if (!secret || !token) return false;
  const prev = new Date(now.getTime() - 3600_000);
  return [makeBackupToken(secret, now), makeBackupToken(secret, prev)].some(good => {
    const a = Buffer.from(good), b = Buffer.from(token);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  });
};
