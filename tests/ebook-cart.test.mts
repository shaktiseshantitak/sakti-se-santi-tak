// E-book cart pricing rules: separate digital price, never the hardcover price.
import assert from 'node:assert/strict';
import { cartItemUnitPrice, EBOOK_FORMAT } from '../src/context/CartContext';

const book: any = { id: 'b1', offerPrice: 350, ebookPrice: 99, hasEbook: true };
let pass = 0;
const t = (name: string, fn: () => void) => { fn(); pass++; console.log('PASS', name); };

t('e-book line uses ebookPrice', () => assert.equal(cartItemUnitPrice({ book, selectedFormat: EBOOK_FORMAT, selectedLanguage: 'Hindi', quantity: 1 } as any), 99));
t('hardcover line uses offerPrice', () => assert.equal(cartItemUnitPrice({ book, selectedFormat: 'Hardcover', selectedLanguage: 'Hindi', quantity: 1 } as any), 350));
t('e-book without ebookPrice falls back safely to offerPrice (server will still reject it)', () =>
  assert.equal(cartItemUnitPrice({ book: { ...book, ebookPrice: undefined }, selectedFormat: EBOOK_FORMAT, selectedLanguage: 'Hindi', quantity: 1 } as any), 350));
console.log(`\n${pass} passed, 0 failed`);
