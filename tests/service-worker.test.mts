// The service worker must never serve a stale page again (the cause of "refresh 2-3 times until the site works").
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

let n = 0;
const ok = async (name: string, fn: () => Promise<void> | void) => { await fn(); n++; console.log('  ✓', name); };
const src = fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

const urlOf = (r: any) => (typeof r === 'string' ? new URL(r, 'https://site.test').href : r.url);
function makeWorld(network: (url: string, req: any) => Promise<Response> | Response) {
  const stores = new Map<string, Map<string, Response>>();
  const caches = {
    open: async (name: string) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const s = stores.get(name)!;
      return {
        match: async (r: any) => s.get(urlOf(r))?.clone(),
        put: async (r: any, res: Response) => { s.set(urlOf(r), res); },
        keys: async () => [...s.keys()].map(u => ({ url: u })),
        delete: async (r: any) => s.delete(typeof r === 'string' ? urlOf(r) : r.url),
      };
    },
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
  };
  const listeners: Record<string, Function> = {};
  const fetchCalls: string[] = [];
  const self: any = { location: { origin: 'https://site.test' }, skipWaiting: () => { self.skipped = true; }, clients: { claim: async () => { self.claimed = true; } },
    addEventListener: (t: string, fn: Function) => { listeners[t] = fn; } };
  const ctx: any = { self, caches, URL, Response, Request, Headers, Promise, console,
    fetch: async (r: any) => { const u = urlOf(r); fetchCalls.push(u); return network(u, r); } };
  vm.createContext(ctx); vm.runInContext(src, ctx);
  const waitAll = async (p: Promise<any>[]) => { await Promise.all(p); await new Promise(r => setTimeout(r, 5)); };
  return {
    self, stores, fetchCalls, caches,
    install: async () => { const p: Promise<any>[] = []; listeners.install({ waitUntil: (x: Promise<any>) => p.push(x) }); await waitAll(p); },
    activate: async () => { const p: Promise<any>[] = []; listeners.activate({ waitUntil: (x: Promise<any>) => p.push(x) }); await waitAll(p); },
    fetch: async (url: string, init: { method?: string; mode?: string } = {}) => {
      let handled: Promise<Response> | null = null;
      const request = { url: new URL(url, 'https://site.test').href, method: init.method || 'GET', mode: init.mode || 'cors' };
      listeners.fetch({ request, respondWith: (p: Promise<Response>) => { handled = p; } });
      if (!handled) return null;
      const res = await handled; await new Promise(r => setTimeout(r, 5)); return res;
    },
  };
}
const html = (body = '<html>app</html>', status = 200) => new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8' } });
const asset = (body = 'x', type = 'text/javascript') => new Response(body, { status: 200, headers: { 'content-type': type } });

await ok('install activates immediately; activate deletes OLD caches (the buggy v1 one) and keeps the new ones', async () => {
  const w = makeWorld(() => html());
  await w.caches.open('dharma-books-v1'); await w.caches.open('assets-v2'); await w.caches.open('something-else');
  await w.install(); await w.activate();
  assert.equal(w.self.skipped, true); assert.equal(w.self.claimed, true);
  assert.ok(!w.stores.has('dharma-books-v1') && !w.stores.has('something-else') && w.stores.has('assets-v2'));
});
await ok('a page visit ALWAYS goes to the network (a cached old page is never served while online)', async () => {
  let version = 1;
  const w = makeWorld(() => html(`<html>site v${version}</html>`));
  assert.equal(await (await w.fetch('/', { mode: 'navigate' }))!.text(), '<html>site v1</html>');
  version = 2; // a new deploy
  assert.equal(await (await w.fetch('/', { mode: 'navigate' }))!.text(), '<html>site v2</html>');
  assert.equal(await (await w.fetch('/book', { mode: 'navigate' }))!.text(), '<html>site v2</html>');
});
await ok('offline: the last good page is shown; if never visited, a plain offline message (503)', async () => {
  let online = true;
  const w = makeWorld(() => { if (!online) throw new Error('offline'); return html('<html>last good</html>'); });
  const cold = makeWorld(() => { throw new Error('offline'); });
  assert.equal((await cold.fetch('/', { mode: 'navigate' }))!.status, 503);
  await w.fetch('/', { mode: 'navigate' }); online = false;
  assert.equal(await (await w.fetch('/anything', { mode: 'navigate' }))!.text(), '<html>last good</html>');
});
await ok('fingerprinted /assets/ files are cached and served from cache without a new download', async () => {
  const w = makeWorld(() => asset('console.log(1)'));
  await w.fetch('/assets/index-abc123.js');
  assert.equal(w.fetchCalls.length, 1);
  const again = await w.fetch('/assets/index-abc123.js');
  assert.equal(await again!.text(), 'console.log(1)');
  assert.equal(w.fetchCalls.length, 1, 'must not re-download (the old worker re-downloaded everything every time)');
});
await ok('HTML or an error answered for a missing /assets/ file is NEVER cached', async () => {
  const w = makeWorld(() => html('<html>spa fallback</html>'));
  await w.fetch('/assets/old-111.css'); await w.fetch('/assets/old-111.css');
  assert.equal(w.fetchCalls.length, 2);
  const w2 = makeWorld(() => new Response('nope', { status: 404, headers: { 'content-type': 'text/plain' } }));
  await w2.fetch('/assets/gone.js'); await w2.fetch('/assets/gone.js');
  assert.equal(w2.fetchCalls.length, 2);
});
await ok('everything else is left alone: other websites (Supabase, Razorpay), /api, /.netlify, POST, images, the worker file itself', async () => {
  const w = makeWorld(() => html());
  for (const u of ['https://abc.supabase.co/rest/v1/books', 'https://checkout.razorpay.com/v1/checkout.js', '/api/orders', '/.netlify/functions/api', '/sw.js', '/images/a.jpg', '/manifest.json'])
    assert.equal(await w.fetch(u), null, u);
  assert.equal(await w.fetch('/', { method: 'POST', mode: 'navigate' }), null);
  assert.equal(w.fetchCalls.length, 0);
});
console.log(`\n${n} checks passed`);
