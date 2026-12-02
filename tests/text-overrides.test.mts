// Control Panel "change any text": cleaning, matching and keeping the spaces around the text.
import assert from 'node:assert/strict';
import { cleanTextOverrides, overrideMap, replaceText } from '../src/lib/textOverrides';

let pass = 0;
const t = (name: string, fn: () => void) => { fn(); pass++; console.log('PASS', name); };

t('bad input gives an empty list', () => {
  assert.deepEqual(cleanTextOverrides(undefined), []);
  assert.deepEqual(cleanTextOverrides('x'), []);
  assert.deepEqual(cleanTextOverrides([null, 5, {}, { from: '', to: 'a' }]), []);
});
t('rows that change nothing are dropped', () => assert.deepEqual(cleanTextOverrides([{ from: 'a', to: 'a' }]), []));
t('text is replaced when it matches exactly', () => {
  const m = overrideMap([{ from: 'Books Catalog', to: 'पुस्तकें' }]);
  assert.equal(replaceText('Books Catalog', m), 'पुस्तकें');
});
t('spaces around the text are kept', () => {
  const m = overrideMap([{ from: 'Home', to: 'मुख्य पृष्ठ' }]);
  assert.equal(replaceText('  Home\n', m), '  मुख्य पृष्ठ\n');
});
t('partial matches and other text are left alone', () => {
  const m = overrideMap([{ from: 'Home', to: 'X' }]);
  assert.equal(replaceText('Home page', m), 'Home page');
});
t('empty replacement removes the text', () => {
  const m = overrideMap([{ from: 'Remove me', to: '' }]);
  assert.equal(replaceText('Remove me', m), '');
});
t('size limits hold', () => {
  const many = Array.from({ length: 500 }, (_, i) => ({ from: 'a' + i, to: 'b' }));
  assert.equal(cleanTextOverrides(many).length, 300);
  assert.equal(cleanTextOverrides([{ from: 'x'.repeat(2000), to: 'y' }])[0].from.length, 600);
});
console.log(`\n${pass} passed, 0 failed`);
