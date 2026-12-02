// Runs migration 030 on a real Postgres engine (in-process, minimal schema).
// Setup once: npm i --no-save @electric-sql/pglite   then: node tests/migration-030.pglite.test.mjs
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;
  CREATE SCHEMA storage;
  CREATE TABLE storage.buckets(id text primary key, name text, public boolean);
  CREATE TABLE storage.objects(id serial, bucket_id text);
  ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
  CREATE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;
  CREATE TYPE payment_status_enum AS ENUM ('Pending','Pending Verification','Paid','Failed','Refunded');
  CREATE TYPE order_status_enum AS ENUM ('Processing','Awaiting Payment','Cancelled','Delivered');
  CREATE TABLE public.books(id text primary key, title text, stock int, updated_at timestamptz);
  CREATE TABLE public.coupons(id text primary key, times_used int, usage_limit int);
  CREATE TABLE public.orders(id uuid primary key default gen_random_uuid(), order_number text, user_id uuid, shipping_address jsonb,
    subtotal numeric, discount_amount numeric, shipping_charge numeric, tax_amount numeric, total_amount numeric, payment_method text,
    payment_status payment_status_enum, order_status order_status_enum, coupon_code_used text, referral_code_used text, updated_at timestamptz);
  CREATE TABLE public.order_items(id uuid primary key default gen_random_uuid(), order_id uuid, book_id text, book_title text,
    unit_price numeric, quantity int, total_price numeric, format text, language text);
  CREATE TABLE public.inventory_movements(book_id text, change_quantity int, movement_type text, reference_id text, notes text);
  CREATE TABLE public.order_status_history(order_id uuid, status order_status_enum, notes text, updated_by uuid);
  INSERT INTO public.books VALUES ('b1','Gita',5,now());
`);
const sql = fs.readFileSync(new URL('../supabase/migrations/030_ebook_delivery.sql', import.meta.url), 'utf8');
// books needs the new columns' target to exist; run twice to prove idempotent
await db.exec(sql); await db.exec(sql);
let pass = 0, fail = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
const order = (fmt, qty) => db.query(
  `SELECT * FROM public.create_order_transactional($1::jsonb, $2::jsonb, NULL)`,
  [JSON.stringify({ order_number: 'T-' + Math.random(), user_id: '00000000-0000-0000-0000-000000000001', shipping_address: {}, subtotal: 100, discount_amount: 0,
    shipping_charge: 0, tax_amount: 0, total_amount: 100, payment_method: 'Razorpay', payment_status: 'Pending Verification', order_status: 'Awaiting Payment' }),
   JSON.stringify([{ book_id: 'b1', book_title: 'Gita', unit_price: 100, quantity: qty, total_price: 100 * qty, format: fmt, language: 'Hindi' }])]);
const stock = async () => (await db.query(`SELECT stock FROM public.books WHERE id='b1'`)).rows[0].stock;

await t('bucket "ebooks" exists and is PRIVATE', async () => {
  const r = await db.query(`SELECT public FROM storage.buckets WHERE id='ebooks'`);
  if (r.rows.length !== 1 || r.rows[0].public !== false) throw new Error('bucket missing or public');
});
await t('new books columns exist', async () => {
  const r = await db.query(`SELECT column_name FROM information_schema.columns WHERE table_name='books' AND column_name IN ('ebook_price','ebook_file_path','ebook_preview_pages')`);
  if (r.rows.length !== 3) throw new Error('missing columns');
});
await t('e-book order does NOT consume physical stock (even when stock is 0)', async () => {
  await db.query(`UPDATE public.books SET stock = 0 WHERE id='b1'`);
  await order('PDF (E-Book)', 1);
  if ((await stock()) !== 0) throw new Error('stock changed');
  await db.query(`UPDATE public.books SET stock = 5 WHERE id='b1'`);
});
await t('physical order still decrements stock', async () => {
  await order('Hardcover', 2);
  if ((await stock()) !== 3) throw new Error('stock is ' + (await stock()));
});
await t('physical order still fails when stock is insufficient', async () => {
  try { await order('Hardcover', 99); } catch (e) { if (String(e.message).includes('INSUFFICIENT_STOCK')) return; throw e; }
  throw new Error('should have failed');
});
await t('cancelling an e-book order does NOT add phantom stock', async () => {
  const before = await stock();
  const r = await order('PDF (E-Book)', 1);
  await db.query(`SELECT public.cancel_order_atomic($1::uuid, ARRAY['Awaiting Payment']::order_status_enum[], 'test')`, [r.rows[0].order_id]);
  if ((await stock()) !== before) throw new Error('stock changed on e-book cancel');
});
await t('cancelling a physical order restores stock', async () => {
  const before = await stock();
  const r = await order('Hardcover', 1);
  await db.query(`SELECT public.cancel_order_atomic($1::uuid, ARRAY['Awaiting Payment']::order_status_enum[], 'test')`, [r.rows[0].order_id]);
  if ((await stock()) !== before) throw new Error('stock not restored');
});
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
