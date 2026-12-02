# Shakti Se Shanti Tak — Audit report (2026-11-10)
Hinglish mein. Har point ke saath saaf likha hai: **DONE** (code mein theek hua + jaancha), **RECOMMEND** (sujhav, abhi nahi kiya), **UNVERIFIED** (jaancha nahi ja saka).

## 1. Architecture (zip se padha)
- Frontend: React + TypeScript + Vite (single page app, apna path-router `src/App.tsx`), Tailwind.
- Backend: Express (`server/index.ts`), Netlify Function ke roop mein chalta hai (`netlify/functions/api.ts`).
- Database/Auth: Supabase (Postgres + RLS + Auth). Files: Cloudflare R2 / Supabase Storage. Payment: Razorpay.
- Migrations: `supabase/migrations/001..030`. Tests: `npm run test:all`.

## 2. Public pages / URLs (App.tsx se)
/, /books, /authors, /blog, /gallery, /faq, /about, /contact, /wishlist, /cart, /checkout, /track-order, /login, /signup, /register,
/dashboard, /affiliate, /affiliates, /reset-password, /email-confirmed, /reviews, /curiosity, /gayatri-secrets, /sitemap, /privacy-policy,
/terms, /shipping-policy, /return-policy, /admin, /admin/login-user/gaytri. (Koi URL badla ya hataya nahi gaya.)

## 3. Issues (priority ke saath)
| # | Priority | Problem | Status |
|---|---|---|---|
| 1 | Critical (business) | E-book poori tarah demo: nakli preview, dummy PDF, har user ko sample dikhta, khareedne par kuch nahi milta | **DONE** — asli private PDF, server-verified download, alag daam, free preview (migration 030, server endpoints, UI). Lint/build/tests pass. Asli Razorpay test-khareed **UNVERIFIED** |
| 2 | High | Password reset kaam nahi karta (link ke baad form nahi) | **DONE (code)** — reset page + recovery redirect pakka kiya. Asli wajah Supabase settings hone ka shak: Redirect URL + email template (setup doc). Live site par **UNVERIFIED** |
| 3 | High | `npm audit`: body-parser (DoS), vite (dev-server), qs | **DONE** — `npm audit fix`, ab 0 vulnerabilities (build + tests dobara pass) |
| 4 | High | `cancel_order_atomic` (migration 021) ENUM column mein untyped CASE likhta hai; Postgres isse reject karta hai, to order cancel/stock wapas nahi hota | **DONE** — 030 mein cast laga; Postgres engine par test (pglite) pass. Asli DB par migration chalane ke baad confirm karein |
| 5 | Medium | Private pages (admin, dashboard, checkout, reset) ke liye noindex/robots disallow nahi tha | **DONE** — SeoHead noindex + robots.txt Disallow |
| 6 | Medium | CSP abhi sirf *Report-Only* hai (enforce nahi) | **RECOMMEND** — browser console mein checkout/admin/video par violations dekh kar enforce karein |
| 7 | Medium | Cart/server variant (`book_variants`) ke daam ignore karte hain; hamesha `books.offer_price` lagta hai | **RECOMMEND** — pehle business rule poochna hoga (variant ka alag daam chahiye?) |
| 8 | Medium | Site SPA hai; Google JS render karta hai, par bina-JS crawlers ko content nahi milta | **RECOMMEND** — prerender/SSR; bada kaam, alag batch |
| 9 | Medium | Main JS bundle ~800 KB (gzip ~210 KB) | **RECOMMEND** — aur lazy-loading; pdf.js sirf preview kholne par load hota hai (lazy) |
| 10 | Low | E-book-only order "Processing" rehta hai | **RECOMMEND** — payment ke baad auto "Delivered" (aapse poochha hai) |
| 11 | Low | `index.html` lang="en" jabki content Hindi/English mix | **RECOMMEND** — page-wise lang |

## 4. Jo already theek mila (padh kar)
Server-side admin check (MFA-verified admin), order tracking IDOR band (guest ko sirf minimal data), upload ke magic-byte checks,
Postgres-backed rate limit (sensitive endpoints fail-closed), security headers + HSTS, service worker sirf `/assets/` cache karta hai
(API/signed URL kabhi cache nahi), `.env` gitignore mein, zip mein koi asli secret/key nahi mila (sirf `.env.example` ke placeholder).
Payment: amount server par nikalta hai; (e-book ke liye bhi wahi rule lagaya).

## 5. Jo nahi hua (imaandari se)
- **Premium redesign (Phase 2/3)**: shuru nahi hua. Ye bada, subjective kaam hai; aap ke approval + asli photos/content ke bina andaaza nahi lagana chahiye. Agle batch mein ek page (Home) se shuru karna sahi rahega.
- **Screenshots, Lighthouse/Core Web Vitals, accessibility (axe) scan**: is environment mein browser nahi hai — **UNVERIFIED**.
- **Live site, Supabase dashboard, Razorpay live/test flow, email delivery**: access nahi — **UNVERIFIED**.
- Poora page-by-page content/a11y review: sirf code-level; har page browser mein nahi dekha gaya.

## 6. Production deploy checklist
1. Backup. 2. Migration 030 run. 3. Supabase Redirect URL + Reset email template (docs/internal/EBOOK_AND_RESET_SETUP.md).
4. Deploy (naye packages pdf-lib, pdfjs-dist; updated lockfile). 5. Admin mein e-book daam + PDF. 6. Razorpay **test mode** se e-book khareed + download + cancel/refund check.
7. Password reset ek asli email se test. 8. Browser console mein CSP report dekhein. 9. Tabhi live keys.
