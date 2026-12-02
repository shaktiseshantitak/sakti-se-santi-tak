import { createClient } from '@supabase/supabase-js';
import { runDailyBackup, makeBackupToken } from '../../src/lib/googleSheetsBackup';

// Scheduled via netlify.toml ([functions."daily-backup"] schedule). A scheduled function may only
// run ~30 seconds, which is NOT enough to write ~30 Google Sheet tabs — that is why the nightly
// backup used to die half-way. So this function only STARTS the real job in a Netlify
// *background* function (netlify/functions/daily-backup-background.ts, up to 15 minutes), signed
// with a one-hour token so nobody else can trigger it. If starting the background job is not
// possible it falls back to running the backup directly (the old behaviour).
export const handler = async () => {
  const secret = process.env.GOOGLE_APPS_SCRIPT_SHARED_SECRET || '';
  const siteUrl = process.env.URL || '';

  if (secret && siteUrl) {
    try {
      const resp = await fetch(`${siteUrl}/.netlify/functions/daily-backup-background`, {
        method: 'POST',
        headers: { 'x-backup-token': makeBackupToken(secret) },
      });
      if (resp.status === 202 || resp.ok) {
        console.log('[Daily Backup] Background job started.');
        return { statusCode: 200, body: JSON.stringify({ started: true }) };
      }
      console.error('[Daily Backup] Background job refused to start, status', resp.status, '- running directly.');
    } catch (err: any) {
      console.error('[Daily Backup] Could not start background job - running directly:', err?.message);
    }
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supabaseUrl || !supabaseKey) {
    console.error('[Daily Backup] Supabase not configured — skipping.');
    return { statusCode: 500, body: 'Supabase not configured.' };
  }
  try {
    const results = await runDailyBackup(createClient(supabaseUrl, supabaseKey));
    console.log('[Daily Backup] Completed:', results.length, 'tabs');
    return { statusCode: 200, body: JSON.stringify({ success: true, tabs: results.length }) };
  } catch (err: any) {
    console.error('[Daily Backup] Failed:', err?.code || '', err?.message);
    return { statusCode: 500, body: JSON.stringify({ error: err?.code || 'FAILED' }) };
  }
};
