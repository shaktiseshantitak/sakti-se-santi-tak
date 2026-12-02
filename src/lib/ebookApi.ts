import { supabase } from './supabase';

// Thin client for the server-side e-book endpoints (migration 030).
// The server decides who owns what; nothing here grants access.

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function readJson(res: Response): Promise<any> {
  try { return await res.json(); } catch { return {}; }
}

export async function fetchEbookPreviewUrl(bookId: string): Promise<{ url: string; pages: number }> {
  const res = await fetch(`/api/ebook/preview/${encodeURIComponent(bookId)}`);
  const body = await readJson(res);
  if (!res.ok || !body.url) throw new Error(body.error || 'Preview is not available right now.');
  return { url: body.url, pages: Number(body.pages) || 0 };
}

export async function fetchEbookLibraryIds(): Promise<string[]> {
  const res = await fetch('/api/ebook/library', { headers: await authHeaders() });
  const body = await readJson(res);
  if (!res.ok) throw new Error(body.error || 'Could not load your E-Library.');
  return Array.isArray(body.bookIds) ? body.bookIds : [];
}

export async function fetchEbookDownloadUrl(bookId: string): Promise<string> {
  const res = await fetch(`/api/ebook/download/${encodeURIComponent(bookId)}`, { headers: await authHeaders() });
  const body = await readJson(res);
  if (!res.ok || !body.url) throw new Error(body.error || 'Could not start the download.');
  return body.url as string;
}
