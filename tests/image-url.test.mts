import assert from 'node:assert/strict';
import { normalizeImageUrl } from '../src/utils/imageUrl.ts';

let n = 0;
const ok = (name: string, fn: () => void) => { fn(); n++; console.log('  ✓', name); };
const ID = '1aB2c3D4e5F6g7H8i9J0kLmNoPqRsTuVw';

ok('empty is fine (clears the field)', () => assert.deepEqual(normalizeImageUrl('  '), { url: '' }));
ok('Google Drive share links (all common shapes) become direct picture links', () => {
  for (const link of [
    `https://drive.google.com/file/d/${ID}/view?usp=sharing`,
    `https://drive.google.com/open?id=${ID}`,
    `https://drive.google.com/uc?export=view&id=${ID}`,
    `https://drive.usercontent.google.com/download?id=${ID}&export=view`,
  ]) {
    const r = normalizeImageUrl(link);
    assert.equal(r.url, `https://lh3.googleusercontent.com/d/${ID}`, link);
    assert.ok(r.note && !r.error);
  }
});
ok('a Drive FOLDER link is refused with a clear reason', () => {
  const r = normalizeImageUrl('https://drive.google.com/drive/folders/' + ID);
  assert.equal(r.url, ''); assert.ok(r.error);
});
ok('normal https links and site paths pass unchanged', () => {
  assert.equal(normalizeImageUrl('https://images.unsplash.com/photo-1?w=600').url, 'https://images.unsplash.com/photo-1?w=600');
  assert.equal(normalizeImageUrl('/images/a.jpg').url, '/images/a.jpg');
});
ok('dangerous or insecure values are refused', () => {
  for (const bad of ['javascript:alert(1)', 'http://example.com/a.jpg', 'data:text/html;base64,PHNjcmlwdD4=', '//evil.com/a.jpg', 'ftp://x/y.jpg', 'just some words', '<img src=x onerror=alert(1)>', 'https://a.com/x y.jpg']) {
    const r = normalizeImageUrl(bad);
    assert.equal(r.url, '', bad); assert.ok(r.error, bad);
  }
});
ok('an image data: URL (offline upload fallback) is allowed', () => {
  assert.equal(normalizeImageUrl('data:image/png;base64,iVBORw0KGgo=').url, 'data:image/png;base64,iVBORw0KGgo=');
});
console.log(`\n${n} checks passed`);
