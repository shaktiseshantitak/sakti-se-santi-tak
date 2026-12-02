import type { Book } from '../types';

/**
 * The website's MAIN book — the one the home page features and whose page lives at the
 * clean address  /book  (instead of /book/book-1791823471410-yd2vn).
 * Same rule the home page already uses: Control Panel "Featured Hero Book", else a book
 * marked featured, else the first book.
 */
export const getMainBook = (books: Book[], settings?: { featuredHeroBookId?: string } | null): Book | undefined =>
  books.find(b => b.id === (settings?.featuredHeroBookId || 'book-shakti')) ||
  books.find(b => b.isFeatured) ||
  books[0];

/** Public address of a book page: '/book' for the main book, '/book/<slug>' for every other book. */
export const bookPath = (book: Pick<Book, 'id' | 'slug'>, main?: Pick<Book, 'id'> | null): string =>
  main && book.id === main.id ? '/book' : `/book/${encodeURIComponent(book.slug)}`;
