// Homepage section order / visibility: saved admin settings must never make the page lose essential sections.
import assert from 'node:assert/strict';
import { normalizeHomepageSections, visibleHomepageSectionTypes } from '../src/lib/homepageSections';

let pass = 0;
const t = (name: string, fn: () => void) => { fn(); pass++; console.log('PASS', name); };
const DEFAULT = ['hero', 'trust', 'about_book', 'testimonials', 'buy_cta'];
const sec = (type: string, order: number, enabled = true, id = type) => ({ id, name: type, type, enabled, order });

t('nothing saved -> default order', () => assert.deepEqual(visibleHomepageSectionTypes(undefined), DEFAULT));
t('empty array -> default order', () => assert.deepEqual(visibleHomepageSectionTypes([]), DEFAULT));
t('garbage (string, null entries) -> default order, no throw', () => {
  assert.deepEqual(visibleHomepageSectionTypes('oops'), DEFAULT);
  assert.deepEqual(visibleHomepageSectionTypes([null, 5, 'x']), DEFAULT);
});
t('saved order is respected', () => {
  const saved = [sec('hero', 1), sec('about_book', 2), sec('trust', 3), sec('testimonials', 4), sec('buy_cta', 5)];
  assert.deepEqual(visibleHomepageSectionTypes(saved), ['hero', 'about_book', 'trust', 'testimonials', 'buy_cta']);
});
t('order is by the order field, not array position', () => {
  const saved = [sec('buy_cta', 5), sec('trust', 2), sec('hero', 1), sec('testimonials', 4), sec('about_book', 3)];
  assert.deepEqual(visibleHomepageSectionTypes(saved), DEFAULT);
});
t('disabled optional section is hidden', () => {
  const saved = DEFAULT.map((ty, i) => sec(ty, i + 1, ty !== 'testimonials'));
  assert.deepEqual(visibleHomepageSectionTypes(saved), ['hero', 'trust', 'about_book', 'buy_cta']);
});
t('essential sections (hero, buy_cta) cannot be switched off', () => {
  const saved = DEFAULT.map((ty, i) => sec(ty, i + 1, false));
  assert.deepEqual(visibleHomepageSectionTypes(saved), ['hero', 'buy_cta']);
});
t('unknown and legacy section types are ignored', () => {
  const saved = [sec('hero', 1), sec('nav_grid', 2), sec('authors', 3), sec('blogs', 4), sec('mystery', 5), sec('trust', 6), sec('about_book', 7), sec('testimonials', 8), sec('buy_cta', 9)];
  assert.deepEqual(visibleHomepageSectionTypes(saved), DEFAULT);
});
t('a section missing from saved data comes back (nothing vanishes)', () => {
  const saved = [sec('hero', 1), sec('about_book', 2), sec('buy_cta', 3)];
  const out = visibleHomepageSectionTypes(saved);
  assert.equal(out.length, 5);
  for (const ty of DEFAULT) assert.ok(out.includes(ty as any), ty + ' present');
});
t('duplicate types are shown once', () => {
  const saved = [...DEFAULT.map((ty, i) => sec(ty, i + 1)), sec('trust', 9, true, 'dup')];
  assert.equal(visibleHomepageSectionTypes(saved).filter(x => x === 'trust').length, 1);
});
t('missing or non-numeric order values do not crash', () => {
  const saved: any[] = [{ type: 'hero', enabled: true }, { type: 'trust', order: 'abc', enabled: true }, sec('buy_cta', 5)];
  const out = normalizeHomepageSections(saved);
  assert.equal(out.length, 5);
  assert.deepEqual(out.map(s => s.order), [1, 2, 3, 4, 5]);
});
t('normalized list always has orders 1..n and enabled flag', () => {
  const out = normalizeHomepageSections([sec('trust', 9, false), sec('hero', 3)]);
  assert.deepEqual(out.map(s => s.order), [1, 2, 3, 4, 5]);
  assert.equal(out.find(s => s.type === 'trust')!.enabled, false);
});
console.log(`\n${pass} passed, 0 failed`);
