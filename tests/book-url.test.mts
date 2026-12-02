// The main book must live at /book; other books keep /book/<id>; old long links keep working.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getMainBook, bookPath } from '../src/utils/mainBook.ts';

let n = 0;
const ok = (name: string, fn: () => void) => { fn(); n++; console.log('  ✓', name); };
const read = (p: string) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const B = (id: string, extra: any = {}) => ({ id, slug: id, ...extra }) as any;

ok('main book = Featured Hero Book from Control Panel', () => {
  const books = [B('b-new'), B('b-hero'), B('b-old')];
  assert.equal(getMainBook(books, { featuredHeroBookId: 'b-hero' })!.id, 'b-hero');
});
ok('no hero setting / hero missing -> featured book, else the first (newest) book', () => {
  assert.equal(getMainBook([B('a'), B('b', { isFeatured: true })], {})!.id, 'b');
  assert.equal(getMainBook([B('a'), B('b')], { featuredHeroBookId: 'gone' })!.id, 'a');
  assert.equal(getMainBook([], {}), undefined);
});
ok('the main book gets the clean address /book; the rest keep /book/<id>', () => {
  const main = B('book-1791823471410-yd2vn');
  assert.equal(bookPath(main, main), '/book');
  assert.equal(bookPath(B('other-1'), main), '/book/other-1');
  assert.equal(bookPath(B('x y'), null), '/book/x%20y');
});
ok('the app opens /book and tidies old long links to /book', () => {
  const app = read('../src/App.tsx');
  assert.ok(app.includes("path === '/book' || path === '/book/'"));
  assert.ok(app.includes("window.history.replaceState({}, '', '/book')"));
  assert.ok(app.includes('bookPath(target, main)'));
  assert.ok(app.includes("if (path.startsWith('/book/'))") || app.includes("path.startsWith('/book/')"));
});
ok('Google (sitemap) and link previews (edge prerender) know /book and use the right domain', () => {
  const server = read('../server/index.ts');
  const edge = read('../netlify/edge-functions/seo-prerender.ts');
  assert.ok(server.includes("mainBook && b.id === mainBook.id ? '/book'"));
  assert.ok(edge.includes('path === "/book"'));
  for (const f of [server, edge]) { assert.ok(f.includes('https://shaktiseshantitak.com')); assert.ok(!/https:\/\/shaktiseshanti\.com/.test(f)); }
});
ok('SEO canonical of the main book is /book', () => {
  assert.ok(read('../src/components/common/SeoHead.tsx').includes('bookPath(currentBook, getMainBook(books, siteSettings))'));
});
console.log(`\n${n} checks passed`);
