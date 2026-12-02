import { createClient } from '@supabase/supabase-js';
import { runDailyBackup, verifyBackupToken } from '../../src/lib/googleSheetsBackup';

// Netlify "background function" (the -background suffix): may run for up to 15 minutes and answers
// 202 immediately. Started only by daily-backup.ts, which proves itself with a one-hour HMAC token.
export const handler = async (event: any) => {
  const secret = process.env.GOOGLE_APPS_SCRIPT_SHARED_SECRET || '';
  const token = event?.headers?.['x-backup-token'] || event?.headers?.['X-Backup-Token'];
  if (!verifyBackupToken(secret, token)) {
    console.error('[Daily Backup BG] Refused: missing/invalid token.');
    return { statusCode: 401, body: 'Unauthorized' };
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supabaseUrl || !supabaseKey) {
    console.error('[Daily Backup BG] Supabase not configured — skipping.');
    return { statusCode: 500, body: 'Supabase not configured.' };
  }
  try {
    const results = await runDailyBackup(createClient(supabaseUrl, supabaseKey));
    console.log('[Daily Backup BG] Completed:', results.length, 'tabs');
    return { statusCode: 200, body: 'ok' };
  } catch (err: any) {
    console.error('[Daily Backup BG] Failed:', err?.code || '', err?.message, err?.tabs?.join?.(', ') || '');
    return { statusCode: 500, body: err?.code || 'FAILED' };
  }
};
