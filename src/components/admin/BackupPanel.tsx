import React, { useEffect, useState } from 'react';
import { FileText, Download, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface Props { sessionToken: string | null | undefined }
interface TabResult { tab: string; rows: number }
interface TabFailure { tab: string; stage: 'read' | 'write' }

const LAST_KEY = 'last-sheets-backup-v1';
type Last = { at: string; ok: boolean; saved: number; failed: number; skipped: number; code?: string; message?: string };

const call = async (token: string | null | undefined, body: Record<string, unknown>) => {
  let resp: Response;
  try {
    resp = await fetch('/api/admin/backup-step', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
  } catch {
    throw { code: 'NETWORK', message: 'Server se connection nahi ho paya. Internet check karke dobara koshish karein.' };
  }
  let data: any = null;
  try { data = await resp.json(); } catch { /* not JSON, e.g. a gateway timeout page */ }
  if (!resp.ok || !data || data.ok === false) {
    throw {
      code: data?.code || `HTTP_${resp.status}`,
      message: data?.message || (resp.status === 504 || resp.status === 502
        ? 'Server ne samay par jawab nahi diya (timeout). Dobara "Backup Now" dabayein.'
        : resp.status === 401 || resp.status === 403
          ? 'Admin login ki avadhi khatam ho gayi. Logout karke dobara login karein.'
          : `Backup nahi ho paya (code ${resp.status}).`),
      tabs: data?.tabs,
    };
  }
  return data;
};

/** Google Sheets backup with live progress and a clear reason when something is wrong. */
export const BackupPanel: React.FC<Props> = ({ sessionToken }) => {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [failed, setFailed] = useState<TabFailure[]>([]);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [summary, setSummary] = useState('');
  const [note, setNote] = useState('');
  const [last, setLast] = useState<Last | null>(null);

  useEffect(() => {
    try { const raw = localStorage.getItem(LAST_KEY); if (raw) setLast(JSON.parse(raw)); } catch { /* none */ }
  }, []);

  const remember = (l: Last) => { setLast(l); try { localStorage.setItem(LAST_KEY, JSON.stringify(l)); } catch { /* private mode */ } };

  const run = async () => {
    setRunning(true); setError(null); setFailed([]); setSummary(''); setNote(''); setProgress({ done: 0, total: 0 });
    const results: TabResult[] = [];
    const bad: TabFailure[] = [];
    const skipped: string[] = [];
    try {
      let ptr = { t: 0, o: 0 };
      for (let guard = 0; guard < 20000; guard++) {
        const step = await call(sessionToken, ptr);
        results.push(...step.results); bad.push(...step.failed); skipped.push(...(step.skipped || []));
        setProgress({ done: Math.min(step.next.t, step.total), total: step.total }); setFailed([...bad]);
        setNote(step.dynamic ? '' : 'Naye tables apne-aap judne ke liye migration 029 chalayein (abhi 33 pehchaani tables ka backup ho raha hai).');
        if (step.done) break;
        ptr = step.next;
      }
      // chunks of one big table arrive as several results — sum them per tab
      const summed = new Map<string, number>();
      for (const r of results) summed.set(r.tab, (summed.get(r.tab) || 0) + r.rows);
      results.length = 0;
      for (const [tab, rows] of summed) results.push({ tab, rows });
      await call(sessionToken, { finalize: true, results, failed: bad, skipped });
      const at = new Date().toLocaleString('en-IN');
      if (bad.length === 0) {
        setSummary(`${results.length} tabs Google Sheet me save ho gaye${skipped.length ? ` (${skipped.length} tab abhi bana hi nahi — migration baaki)` : ''}.`);
        remember({ at, ok: true, saved: results.length, failed: 0, skipped: skipped.length });
      } else {
        setError({ code: 'TAB_FAILED', message: `${results.length} tabs save hue, par ${bad.length} tab save nahi hue (neeche dekhein).` });
        remember({ at, ok: false, saved: results.length, failed: bad.length, skipped: skipped.length, code: 'TAB_FAILED' });
      }
    } catch (e: any) {
      const err = { code: String(e?.code || 'UNKNOWN'), message: String(e?.message || 'Backup nahi ho paya.') };
      setError(err);
      remember({ at: new Date().toLocaleString('en-IN'), ok: false, saved: results.length, failed: bad.length, skipped: skipped.length, code: err.code, message: err.message });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3">
      <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-white flex items-center gap-2">
        <FileText className="w-5 h-5 text-emerald-600" /> Google Sheets Backup
      </h3>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Supabase ki SAARI tables (Orders, Books, Customers, Reviews, Settings… har table ka alag tab) roz raat ko apne-aap aur yahan se kabhi bhi Google Sheet me save hoti hain. Password/secret jaise columns "[hidden]" likhe jaate hain.
        Pehli baar setup: GOOGLE_SHEET_BACKUP_SETUP.md (Netlify me <code>GOOGLE_APPS_SCRIPT_WEBHOOK_URL</code> aur <code>GOOGLE_APPS_SCRIPT_SHARED_SECRET</code>).
      </p>

      <button
        type="button"
        onClick={run}
        disabled={running}
        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-2 w-fit"
      >
        <Download className="w-4 h-4" /> {running ? 'Backup ho raha hai…' : 'Backup Now'}
      </button>

      {(running || progress.total > 0) && (
        <div aria-live="polite">
          <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
            <div className="h-full bg-emerald-600 transition-all" style={{ width: `${progress.total ? Math.round((progress.done / progress.total) * 100) : 0}%` }} />
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">{progress.done} / {progress.total} tabs</p>
        </div>
      )}

      {note && <p className="text-[11px] text-amber-700">{note}</p>}
      {summary && <p className="text-xs font-bold text-emerald-700 flex items-start gap-1.5"><CheckCircle2 className="w-4 h-4 shrink-0" /> {summary}</p>}

      {error && (
        <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-zinc-800 p-3 space-y-1.5">
          <p className="text-xs font-bold text-rose-700 flex items-start gap-1.5"><XCircle className="w-4 h-4 shrink-0" /> Backup poora nahi hua</p>
          <p className="text-xs text-zinc-700 dark:text-zinc-300">{error.message}</p>
          {failed.length > 0 && (
            <ul className="text-[11px] text-zinc-600 dark:text-zinc-400 list-disc ml-5">
              {failed.map(f => <li key={f.tab + f.stage}>{f.tab} — {f.stage === 'read' ? 'database se padha nahi gaya' : 'Sheet me likha nahi gaya'}</li>)}
            </ul>
          )}
          <p className="text-[10px] text-zinc-500">Dikkat ka code: {error.code}</p>
        </div>
      )}

      {last && !running && (
        <p className="text-[11px] text-zinc-500 flex items-start gap-1.5">
          {last.ok ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
          Aakhri koshish (is browser se): {last.at} — {last.ok ? `${last.saved} tabs save` : `fail${last.code ? ' (' + last.code + ')' : ''}`}
        </p>
      )}
    </div>
  );
};
