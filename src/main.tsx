import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyCachedTheme } from './components/common/ThemeColorInjector';

applyCachedTheme(); // paint the last saved colours before React starts (no colour flash)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// If a page chunk fails to load (typically: the site was updated while this tab was open, so the old
// file no longer exists) reload ONCE to pick up the new version instead of leaving a half-working page.
const RELOAD_KEY = 'chunk-reload-at';
const reloadOnce = () => {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < 60_000) return; // never loop
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch { /* storage blocked: still reload once below */ }
  window.location.reload();
};
window.addEventListener('vite:preloadError', (e) => { e.preventDefault(); reloadOnce(); });
window.addEventListener('unhandledrejection', (e) => {
  const msg = String((e.reason && (e.reason.message || e.reason)) || '');
  if (/dynamically imported module|Importing a module script failed|Loading chunk|error loading dynamically/i.test(msg)) reloadOnce();
});

if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then((reg) => {
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    }).catch(() => {});
  });
}
