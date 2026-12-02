/**
 * Last-known PUBLIC catalogue (books, categories, authors, blog, gallery, FAQs, testimonials, videos,
 * events, site settings) kept in this browser so a returning visitor sees the real site instantly while
 * fresh data loads in the background (stale-while-revalidate). Before this, every visit first showed
 * built-in demo content and swapped to the real content only after the database answered (5-7 s on a
 * slow phone connection).
 *
 * Only data that is public anyway is stored — never orders, coupons, reviews moderation data, audit
 * logs or messages. It is only ever READ as plain data and rendered through React (escaped).
 */
export const CATALOG_CACHE_KEY = 'public-catalog-cache-v1';
export const CATALOG_CACHE_FIELDS = ['books', 'categories', 'authors', 'blogs', 'gallery', 'faqs', 'testimonials', 'videos', 'events'] as const;
export type CatalogCache = Partial<Record<typeof CATALOG_CACHE_FIELDS[number], any[]>> & { siteSettings?: Record<string, any> };

export const readCatalogCache = (storage: Pick<Storage, 'getItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): CatalogCache | null => {
  try {
    const raw = storage?.getItem(CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const out: CatalogCache = {};
    for (const f of CATALOG_CACHE_FIELDS) if (Array.isArray(parsed[f])) out[f] = parsed[f];
    if (parsed.siteSettings && typeof parsed.siteSettings === 'object' && !Array.isArray(parsed.siteSettings)) out.siteSettings = parsed.siteSettings;
    return Object.keys(out).length ? out : null;
  } catch {
    return null;
  }
};

/** Merges fresh pieces into the stored copy (a piece that failed to load keeps its previous cached value). */
export const writeCatalogCache = (fresh: CatalogCache, storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): void => {
  try {
    if (!storage) return;
    const merged: CatalogCache = { ...(readCatalogCache(storage) || {}) };
    for (const f of CATALOG_CACHE_FIELDS) if (Array.isArray(fresh[f])) merged[f] = fresh[f];
    if (fresh.siteSettings) merged.siteSettings = fresh.siteSettings;
    storage.setItem(CATALOG_CACHE_KEY, JSON.stringify(merged));
  } catch { /* storage full / blocked — the site simply works without the cache */ }
};
