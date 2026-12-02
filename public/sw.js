/*
 * Service worker — rewritten so a visitor can NEVER be stuck on an old/broken version of the site.
 *
 * What went wrong before: the old worker answered EVERY request from its cache first (including the
 * page itself, index.html). After each deploy a returning visitor was served the OLD page, whose CSS/JS
 * files no longer exist on the server; Netlify then answered those missing files with index.html, so
 * the browser got "CSS" and "JS" that were really HTML => an unstyled, stretched page, a blank screen,
 * and "refresh 2-3 times until it works". It also re-downloaded every cached file in the background on
 * every request, which made slow mobile connections even slower.
 *
 * Rules now:
 *  1. The page (navigations / HTML) is ALWAYS fetched from the network first. The cached copy is used
 *     only when the network is really unavailable (offline).
 *  2. Only the fingerprinted build files under /assets/ are cached (cache-first). Their file name changes
 *     whenever their content changes, so they can never be stale. HTML/error answers are never cached.
 *  3. Everything else (API, Supabase, images, fonts, sitemap, robots …) is left to the browser untouched.
 *  4. Old caches are deleted on activation.
 */
const ASSET_CACHE = 'assets-v2';
const SHELL_CACHE = 'shell-v2';
const SHELL_KEY = '/index.html';
const MAX_ASSETS = 150;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== ASSET_CACHE && k !== SHELL_CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

const isHtml = (res) => (res.headers.get('content-type') || '').toLowerCase().includes('text/html');

async function trimAssets() {
  const cache = await caches.open(ASSET_CACHE);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_ASSETS; i++) await cache.delete(keys[i]);
}

async function networkFirstPage(request) {
  try {
    const res = await fetch(request);
    if (res && res.ok && isHtml(res)) {
      const copy = res.clone();
      caches.open(SHELL_CACHE).then((c) => c.put(SHELL_KEY, copy)).catch(() => {});
    }
    return res;
  } catch (err) {
    const cached = await caches.open(SHELL_CACHE).then((c) => c.match(SHELL_KEY));
    if (cached) return cached;
    return new Response('You are offline. Please check your internet connection and try again.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

async function cacheFirstAsset(request) {
  const cache = await caches.open(ASSET_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  // Cache only a real file — never an error page or the HTML that a missing file may be answered with.
  if (res && res.ok && !isHtml(res)) {
    cache.put(request, res.clone()).then(trimAssets).catch(() => {});
  }
  return res;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Supabase, Razorpay, fonts, analytics: not ours
  const path = url.pathname;
  if (path.startsWith('/api') || path.startsWith('/.netlify') || path === '/sw.js') return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request));
    return;
  }
  if (path.startsWith('/assets/')) {
    event.respondWith(cacheFirstAsset(request));
  }
  // anything else: default browser behaviour
});
