// First-load behaviour: nothing may block the first paint, a new deploy must not leave visitors on a broken page,
// and a returning visitor must see real content immediately.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readCatalogCache, writeCatalogCache, CATALOG_CACHE_KEY } from '../src/lib/catalogCache.ts';

let n = 0;
const ok = (name: string, fn: () => void) => { fn(); n++; console.log('  ✓', name); };
const read = (p: string) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), raw: m }; };

ok('index.html no longer blocks every page on Razorpay; it shows a styled loading screen instantly', () => {
  const h = read('../index.html');
  assert.ok(!/<script[^>]+checkout\.razorpay\.com/i.test(h));
  assert.ok(h.includes('id="boot-shell"') && h.includes('.boot-bar'));
  assert.ok(h.indexOf('id="boot-shell"') > h.indexOf('<div id="root">') && h.indexOf('id="boot-shell"') < h.indexOf('</div>\n    <script type="module"') );
  assert.ok(h.includes('width=device-width, initial-scale=1.0'));
});
ok('Razorpay loads only on demand, from the one official address, and checkout waits for it', () => {
  const l = read('../src/lib/razorpayLoader.ts');
  assert.ok(l.includes("'https://checkout.razorpay.com/v1/checkout.js'") && l.includes('s.async = true'));
  assert.equal((l.match(/https?:\/\//g) || []).length, 1);
  const c = read('../src/pages/CheckoutPage.tsx');
  assert.ok(c.includes('useEffect(() => { loadRazorpayScript(); }, [])') && c.includes('await loadRazorpayScript()'));
});
ok('a missing build file is a real 404 (rule placed BEFORE the catch-all), and sw.js / index.html are always revalidated', () => {
  const t = read('../netlify.toml');
  const a = t.indexOf('from = "/assets/*"\n  to = "/404.html"\n  status = 404');
  const spa = t.indexOf('from = "/*"\n  to = "/index.html"');
  assert.ok(a > 0 && spa > a, '/assets 404 rule must come before the SPA rule');
  assert.ok(/for = "\/sw\.js"\s*\n\s*\[headers\.values\]\s*\n\s*Cache-Control = "no-cache"/.test(t));
  assert.ok(/for = "\/index\.html"\s*\n\s*\[headers\.values\]\s*\n\s*Cache-Control = "no-cache"/.test(t));
  assert.ok(fs.existsSync(new URL('../public/404.html', import.meta.url)));
});
ok('if a page file fails to load after an update the app reloads ONCE (never loops), the worker registration bypasses the HTTP cache', () => {
  const m = read('../src/main.tsx');
  assert.ok(m.includes("'vite:preloadError'") && m.includes('unhandledrejection') && m.includes('60_000') && m.includes("updateViaCache: 'none'"));
  assert.ok(!m.includes('controllerchange'), 'must not reload mid-checkout when a new worker activates');
});
ok('the loading screen in the app is the same markup as the one in index.html', () => {
  const app = read('../src/App.tsx');
  assert.ok(app.includes('if (!catalogReady)') && app.includes('id="boot-shell"') && app.includes('className="boot-om"'));
});
ok('returning visitor: cached public data round-trips; garbage / wrong shapes are ignored', () => {
  const s = mem();
  assert.equal(readCatalogCache(s), null);
  writeCatalogCache({ books: [{ id: 'b1' }], siteSettings: { siteName: 'X' } }, s);
  assert.deepEqual(readCatalogCache(s), { books: [{ id: 'b1' }], siteSettings: { siteName: 'X' } });
  s.raw.set(CATALOG_CACHE_KEY, '{not json'); assert.equal(readCatalogCache(s), null);
  s.raw.set(CATALOG_CACHE_KEY, JSON.stringify({ books: 'nope', siteSettings: [1] })); assert.equal(readCatalogCache(s), null);
  s.raw.set(CATALOG_CACHE_KEY, JSON.stringify([1, 2])); assert.equal(readCatalogCache(s), null);
});
ok('a piece that failed to load keeps its previous cached value; unknown keys are never stored', () => {
  const s = mem();
  writeCatalogCache({ books: [{ id: 'b1' }], blogs: [{ id: 'x' }] }, s);
  writeCatalogCache({ books: [{ id: 'b2' }], blogs: undefined, orders: [{ secret: 1 }], coupons: [1] } as any, s);
  const c: any = readCatalogCache(s);
  assert.deepEqual(c.books, [{ id: 'b2' }]); assert.deepEqual(c.blogs, [{ id: 'x' }]);
  assert.ok(!s.raw.get(CATALOG_CACHE_KEY)!.includes('secret') && c.orders === undefined && c.coupons === undefined);
});
ok('storage that is full or blocked never breaks the site', () => {
  assert.doesNotThrow(() => writeCatalogCache({ books: [1] }, { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); } }));
  assert.doesNotThrow(() => writeCatalogCache({ books: [1] }, null));
  assert.equal(readCatalogCache({ getItem: () => { throw new Error('blocked'); } }), null);
});
ok('only PUBLIC data is cached — orders, coupons, reviews, audit logs and messages are never written', () => {
  const c = read('../src/context/BookContext.tsx');
  const i = c.indexOf('writeCatalogCache({');
  const block = c.slice(i, c.indexOf('});', i));
  for (const bad of ['orders', 'coupons', 'reviews', 'audit', 'contact', 'oData', 'cpData', 'rData']) assert.ok(!block.includes(bad), bad);
  assert.ok(c.includes('setCatalogReady(true)') && c.includes('setCatalogReady(true), 8000)'));
});
console.log(`\n${n} checks passed`);
