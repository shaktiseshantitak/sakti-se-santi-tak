import type { HomepageSection } from '../types';

// The homepage sections that HomePage.tsx can actually render, in the default order.
// Anything else found in saved settings (older nav_grid / authors / blogs entries) is
// ignored here because the homepage has no component for it.
export type RenderableSectionType = 'hero' | 'trust' | 'about_book' | 'testimonials' | 'buy_cta';

export const RENDERABLE_SECTIONS: { type: RenderableSectionType; id: string; name: string; essential: boolean }[] = [
  { type: 'hero', id: 'hero', name: 'Main Hero Banner', essential: true },
  { type: 'trust', id: 'trust', name: 'Trust & Features', essential: false },
  { type: 'about_book', id: 'featured', name: 'Featured Book Spotlight', essential: false },
  { type: 'testimonials', id: 'testimonials', name: 'Testimonials & Stats', essential: false },
  { type: 'buy_cta', id: 'buy_cta', name: 'Final Buy CTA', essential: true },
];

const TYPES = new Set<string>(RENDERABLE_SECTIONS.map(s => s.type));
const isEssential = (type: string) => RENDERABLE_SECTIONS.find(s => s.type === type)?.essential === true;

export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSection[] = RENDERABLE_SECTIONS.map((s, i) => ({
  id: s.id, name: s.name, type: s.type, enabled: true, order: i + 1,
}));

/**
 * Turns whatever is stored in siteSettings.homepageSections into a safe, complete list.
 * Never throws and never returns fewer sections than the site needs:
 *  - unknown types and duplicate types are dropped
 *  - a section missing from the saved data is added back, enabled, at its default position
 *  - essential sections (hero, buy_cta) are always enabled
 *  - empty, malformed or non-array input gives the default order
 */
export function normalizeHomepageSections(saved: unknown): HomepageSection[] {
  if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_HOMEPAGE_SECTIONS.map(s => ({ ...s }));

  const seen = new Set<string>();
  const present: HomepageSection[] = [];
  const entries = saved
    .filter((s: any) => s && typeof s === 'object' && typeof s.type === 'string' && TYPES.has(s.type))
    .map((s: any, i: number) => ({ s, i, order: Number.isFinite(Number(s.order)) ? Number(s.order) : 1e6 + i }))
    .sort((a, b) => a.order - b.order || a.i - b.i);

  for (const { s } of entries) {
    if (seen.has(s.type)) continue;
    seen.add(s.type);
    const def = RENDERABLE_SECTIONS.find(r => r.type === s.type)!;
    present.push({
      id: typeof s.id === 'string' && s.id ? s.id : def.id,
      name: def.name,
      type: s.type,
      enabled: isEssential(s.type) ? true : s.enabled !== false,
      order: 0,
    });
  }

  RENDERABLE_SECTIONS.forEach((def, defaultIndex) => {
    if (seen.has(def.type)) return;
    present.splice(Math.min(defaultIndex, present.length), 0, {
      id: def.id, name: def.name, type: def.type, enabled: true, order: 0,
    });
  });

  return present.map((s, i) => ({ ...s, order: i + 1 }));
}

/** The ordered list of section types the homepage should draw (disabled ones removed). */
export function visibleHomepageSectionTypes(saved: unknown): RenderableSectionType[] {
  try {
    return normalizeHomepageSections(saved).filter(s => s.enabled).map(s => s.type as RenderableSectionType);
  } catch {
    return DEFAULT_HOMEPAGE_SECTIONS.map(s => s.type as RenderableSectionType);
  }
}

export const isEssentialSection = isEssential;
