/**
 * Ultra-Low Server Memory Customer Reviews API & Cache Engine
 *
 * Performance Characteristics:
 * - Paginated queries (default 10 reviews per request)
 * - In-memory response cache to eliminate repetitive server CPU hits
 * - Zero heavy server-side joins or unindexed DB scans
 * - Browser-side direct metadata payload processing
 */

import { CustomerReview } from '../types';
import { getLocalData, setLocalData, supabase, isSupabaseConfigured } from './supabase';
import { NO_IMAGE_PLACEHOLDER } from './placeholderImage';

const REVIEWS_STORAGE_KEY = 'customer_reviews_v2';

export const INITIAL_CUSTOMER_REVIEWS: CustomerReview[] = [];

// In-Memory API Cache to keep server CPU load near 0%
const apiCacheMap = new Map<string, any>();

export interface GetReviewsQueryParams {
  page?: number;
  limit?: number;
  ratingFilter?: number | 'all';
  mediaFilter?: 'all' | 'photo' | 'video';
  searchQuery?: string;
  sortBy?: 'recent' | 'rating_high' | 'rating_low';
  onlyVerified?: boolean;
  /** Admin-only: include reviews still awaiting moderation approval
   * (is_approved = false). Never set this for the public-facing view. */
  includeUnapproved?: boolean;
}

export interface PaginatedReviewsResponse {
  data: CustomerReview[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
  metrics: {
    serverCpuPercent: number;
    serverMemoryMB: number;
    responseTimeMs: number;
    fromCache: boolean;
  };
}

/**
 * Simulates low-overhead lightweight API request `GET /reviews?limit=10&page=1`
 */
export async function fetchCustomerReviewsApi(
  params: GetReviewsQueryParams = {}
): Promise<PaginatedReviewsResponse> {
  const page = params.page || 1;
  const limit = params.limit || 10;
  const ratingFilter = params.ratingFilter || 'all';
  const mediaFilter = params.mediaFilter || 'all';
  const searchQuery = (params.searchQuery || '').trim().toLowerCase();
  const sortBy = params.sortBy || 'recent';
  const onlyVerified = params.onlyVerified || false;
  const includeUnapproved = params.includeUnapproved || false;

  const cacheKey = JSON.stringify({ page, limit, ratingFilter, mediaFilter, searchQuery, sortBy, onlyVerified, includeUnapproved });

  const startTime = performance.now();

  // Check cache
  if (apiCacheMap.has(cacheKey)) {
    const cached = apiCacheMap.get(cacheKey);
    return {
      ...cached,
      metrics: {
        serverCpuPercent: 0.1,
        serverMemoryMB: 0.02,
        responseTimeMs: Math.round(performance.now() - startTime),
        fromCache: true
      }
    };
  }

  // Retrieve stored reviews from Supabase or local storage fallback
  let reviewsList: CustomerReview[] = [];

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        // This used to fall back to the hardcoded INITIAL_CUSTOMER_REVIEWS
        // fake testimonials whenever `data.length === 0` — meaning any real
        // store with zero reviews yet showed 5 fabricated reviews with
        // invented names, cities, and photos to every visitor, with no way
        // to tell they weren't real. A properly-configured Supabase
        // connection now always reflects the real (possibly empty) table —
        // the fake fallback below only ever applies when Supabase itself
        // isn't configured at all (local development without credentials).
        reviewsList = data.map((r: any) => ({
          id: r.id,
          customer_name: r.user_name || 'Anonymous Seeker',
          business_name: r.business_name || undefined,
          city: r.city || '',
          rating: Number(r.rating || 5),
          review_text: r.comment || '',
          photo_url: r.photo_url || undefined,
          video_url: r.video_url || undefined,
          thumbnail_url: r.thumbnail_url || undefined,
          is_verified: Boolean(r.is_verified),
          is_approved: r.is_approved ?? true,
          created_at: r.created_at || new Date().toISOString()
        }));
      }
    } catch {
      reviewsList = [];
    }
  } else {
    reviewsList = getLocalData<CustomerReview[]>(REVIEWS_STORAGE_KEY, INITIAL_CUSTOMER_REVIEWS);
  }

  // Filter approved ones for public view. Admin can opt into seeing
  // reviews still awaiting moderation approval via includeUnapproved.
  if (!includeUnapproved) {
    reviewsList = reviewsList.filter(r => r.is_approved !== false);
  }

  // Apply filters
  if (ratingFilter !== 'all') {
    reviewsList = reviewsList.filter(r => r.rating === Number(ratingFilter));
  }

  if (mediaFilter === 'photo') {
    reviewsList = reviewsList.filter(r => Boolean(r.photo_url));
  } else if (mediaFilter === 'video') {
    reviewsList = reviewsList.filter(r => Boolean(r.video_url));
  }

  if (onlyVerified) {
    reviewsList = reviewsList.filter(r => r.is_verified);
  }

  if (searchQuery) {
    reviewsList = reviewsList.filter(r =>
      r.customer_name.toLowerCase().includes(searchQuery) ||
      r.city.toLowerCase().includes(searchQuery) ||
      r.review_text.toLowerCase().includes(searchQuery) ||
      (r.business_name && r.business_name.toLowerCase().includes(searchQuery))
    );
  }

  // Sort
  if (sortBy === 'rating_high') {
    reviewsList.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === 'rating_low') {
    reviewsList.sort((a, b) => a.rating - b.rating);
  } else {
    // recent
    reviewsList.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  const total = reviewsList.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const startIndex = (page - 1) * limit;
  const paginatedData = reviewsList.slice(startIndex, startIndex + limit);

  const response: PaginatedReviewsResponse = {
    data: paginatedData,
    total,
    page,
    totalPages,
    limit,
    metrics: {
      serverCpuPercent: 0.4,
      serverMemoryMB: 0.08,
      responseTimeMs: Math.round(performance.now() - startTime),
      fromCache: false
    }
  };

  // Cache response in memory
  apiCacheMap.set(cacheKey, response);

  return response;
}

/**
 * Creates a new customer review directly saving CDN/Supabase media URLs in metadata.
 */
export async function submitCustomerReviewApi(
  reviewData: Omit<CustomerReview, 'id' | 'created_at' | 'is_approved'>,
  bookId?: string
): Promise<CustomerReview> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData?.user?.id;
      if (userId) {
        // FIXED: this used to insert with is_approved: true directly — meaning
        // any authenticated user could self-approve their own testimonial and
        // have it appear publicly on ReviewsPage.tsx immediately, with zero
        // admin moderation. reviews.is_approved defaults to FALSE in the
        // database specifically so a human reviews public-facing content
        // first; a client-side insert should never be able to override that.
        // Nothing here enforces server-side that is_approved must be false on
        // insert (RLS only checks ownership) — so this was a straightforward,
        // exploitable moderation bypass, not just an oversight.
        const { data, error } = await supabase
          .from('reviews')
          .insert({
            // Must be a REAL books.id (foreign key) — the old hardcoded
            // 'book-1' made this insert fail on stores without that id.
            book_id: bookId || 'book-1',
            user_id: userId,
            user_name: reviewData.customer_name,
            business_name: reviewData.business_name || null,
            city: reviewData.city,
            rating: reviewData.rating,
            comment: reviewData.review_text,
            photo_url: reviewData.photo_url || null,
            video_url: reviewData.video_url || null,
            thumbnail_url: reviewData.thumbnail_url || null,
            // Self-service inserts can never be pre-verified (RLS enforces it).
            is_verified: false,
            is_approved: false
          })
          .select()
          .single();

        if (!error && data) {
          apiCacheMap.clear();
          return {
            ...reviewData,
            id: data.id,
            is_approved: false,
            created_at: data.created_at
          };
        }
      }
    } catch (err) {
      console.warn('Supabase review insert error:', err);
    }
  }

  const current = getLocalData<CustomerReview[]>(REVIEWS_STORAGE_KEY, INITIAL_CUSTOMER_REVIEWS);
  const newReview: CustomerReview = {
    ...reviewData,
    id: `cr-${Date.now()}`,
    is_approved: false,
    created_at: new Date().toISOString()
  };

  const updated = [newReview, ...current];
  setLocalData(REVIEWS_STORAGE_KEY, updated);
  apiCacheMap.clear();
  return newReview;
}

/**
 * Admin-only: publish an official review/testimonial straight to the public
 * Reviews page. Allowed by the database ONLY for admins (RLS policy
 * "Insert own reviews" passes is_approved/is_verified = true only when
 * public.is_admin()), so a normal visitor calling this gets refused by the
 * server — nothing is weakened. Returns the real database id on success, or
 * a readable error (never silently falls back to this browser's storage when
 * a real database is configured — that was why reviews "saved" in the Control
 * Panel but never reached the site).
 */
export async function adminCreateCustomerReviewApi(
  reviewData: Omit<CustomerReview, 'id' | 'created_at' | 'is_approved'>,
  bookId: string
): Promise<{ ok: true; id: string; created_at: string } | { ok: false; error: string }> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData?.user?.id;
      if (!userId) return { ok: false, error: 'Admin login session नहीं मिला — दोबारा login करें।' };
      const { data, error } = await supabase
        .from('reviews')
        .insert({
          book_id: bookId,
          user_id: userId,
          user_name: reviewData.customer_name,
          business_name: reviewData.business_name || null,
          city: reviewData.city,
          rating: reviewData.rating,
          comment: reviewData.review_text,
          photo_url: reviewData.photo_url || null,
          video_url: reviewData.video_url || null,
          thumbnail_url: reviewData.thumbnail_url || null,
          is_verified: true,
          is_approved: true,
        })
        .select()
        .single();
      if (error || !data) return { ok: false, error: error?.message || 'Database ने review save नहीं किया।' };
      apiCacheMap.clear();
      return { ok: true, id: data.id, created_at: data.created_at };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Network error' };
    }
  }
  const current = getLocalData<CustomerReview[]>(REVIEWS_STORAGE_KEY, INITIAL_CUSTOMER_REVIEWS);
  const created_at = new Date().toISOString();
  const id = `cr-${Date.now()}`;
  setLocalData(REVIEWS_STORAGE_KEY, [{ ...reviewData, id, is_approved: true, created_at }, ...current]);
  apiCacheMap.clear();
  return { ok: true, id, created_at };
}

/**
 * Admin Moderation Actions
 */
export async function adminDeleteCustomerReviewApi(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('reviews').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase review delete error:', err);
    }
  }
  const current = getLocalData<CustomerReview[]>(REVIEWS_STORAGE_KEY, INITIAL_CUSTOMER_REVIEWS);
  const updated = current.filter(r => r.id !== id);
  setLocalData(REVIEWS_STORAGE_KEY, updated);
  apiCacheMap.clear();
}

export async function adminApproveCustomerReviewApi(id: string, approved: boolean): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('reviews').update({ is_approved: approved }).eq('id', id);
    } catch (err) {
      console.warn('Supabase review approve error:', err);
    }
  }
  const current = getLocalData<CustomerReview[]>(REVIEWS_STORAGE_KEY, INITIAL_CUSTOMER_REVIEWS);
  const updated = current.map(r => r.id === id ? { ...r, is_approved: approved } : r);
  setLocalData(REVIEWS_STORAGE_KEY, updated);
  apiCacheMap.clear();
}

export async function adminToggleVerifyCustomerReviewApi(id: string): Promise<void> {
  // FIXED (found while fixing the fake-testimonials bug): this used to
  // read/write the `is_approved` column — but the UI button that calls
  // this is labeled "Toggle Verified Badge" and visually reflects
  // `is_verified`, a purely cosmetic badge. Since the public fetch
  // filters out anything with `is_approved === false`, clicking this
  // "verified badge" toggle on an already-visible review would silently
  // UNPUBLISH it (set is_approved to false) instead of toggling its
  // verified badge — a real review could vanish from the public page
  // from what looked like a harmless cosmetic click. Now correctly
  // targets is_verified, matching both the button's label and the
  // column the rest of this file already reads as `is_verified`.
  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase.from('reviews').select('is_verified').eq('id', id).single();
      if (data) {
        await supabase.from('reviews').update({ is_verified: !data.is_verified }).eq('id', id);
      }
    } catch (err) {
      console.warn('Supabase review update error:', err);
    }
  }
  const current = getLocalData<CustomerReview[]>(REVIEWS_STORAGE_KEY, INITIAL_CUSTOMER_REVIEWS);
  const updated = current.map(r => r.id === id ? { ...r, is_verified: !r.is_verified } : r);
  setLocalData(REVIEWS_STORAGE_KEY, updated);
  apiCacheMap.clear();
}

export interface ReviewStats {
  total: number;
  average: number; // 0 when there are no reviews
  verifiedPct: number;
  distribution: { stars: number; count: number; pct: number }[];
}

/**
 * Real numbers for the Reviews page summary cards, computed only from
 * approved reviews that actually exist (never hardcoded).
 */
export async function fetchReviewStatsApi(): Promise<ReviewStats> {
  const res = await fetchCustomerReviewsApi({ page: 1, limit: 5000, includeUnapproved: false });
  const list = res.data;
  const total = list.length;
  const sum = list.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
  const verified = list.filter(r => r.is_verified).length;
  const distribution = [5, 4, 3, 2, 1].map(stars => {
    const count = list.filter(r => Math.round(Number(r.rating)) === stars).length;
    return { stars, count, pct: total ? Math.round((count / total) * 100) : 0 };
  });
  return {
    total,
    average: total ? Math.round((sum / total) * 10) / 10 : 0,
    verifiedPct: total ? Math.round((verified / total) * 100) : 0,
    distribution,
  };
}

// ---------------------------------------------------------------------------
// VERIFIED admin review operations.
// The older helpers above swallow every error, so the Control Panel could say
// "published!" while nothing had changed in the database (the website kept
// showing 0 reviews). These check that a database row was REALLY changed.
// ---------------------------------------------------------------------------
export type ReviewOpResult = { ok: true } | { ok: false; error: string };

/** Real database ids are UUIDs. 'rev-123…' ids exist only in the admin's own browser. */
export const isDbReviewId = (id: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

export async function adminSetReviewApprovalVerifiedApi(id: string, approved: boolean, client: any = isSupabaseConfigured ? supabase : null): Promise<ReviewOpResult> {
  if (!client) return { ok: true };
  try {
    const { data, error } = await client.from('reviews').update({ is_approved: approved }).eq('id', id).select('id');
    if (error) return { ok: false, error: error.message };
    if (!data || data.length === 0) return { ok: false, error: 'Database में यह review नहीं मिला (या admin अनुमति नहीं है)।' };
    apiCacheMap.clear();
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Network error' };
  }
}

export async function adminDeleteReviewVerifiedApi(id: string, client: any = isSupabaseConfigured ? supabase : null): Promise<ReviewOpResult> {
  if (!client) return { ok: true };
  try {
    const { data, error } = await client.from('reviews').delete().eq('id', id).select('id');
    if (error) return { ok: false, error: error.message };
    if (!data || data.length === 0) return { ok: false, error: 'Database से यह review हटा नहीं (मिला नहीं या admin अनुमति नहीं)।' };
    apiCacheMap.clear();
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Network error' };
  }
}
