-- ====================================================================
-- Migration 030: real e-book (PDF) delivery
--
-- Before this, "PDF (E-Book)" was a demo: the preview was generated fake
-- text, the dashboard "E-Library" showed a sample PDF of every book to
-- every user, and nothing was downloadable after purchase.
--
-- Adds: separate e-book price, a PRIVATE storage bucket for the full PDF,
-- a configurable free-preview page count, and makes the order functions
-- skip physical stock for e-book lines (digital goods have no stock).
-- Entitlement is derived from order_items + orders (paid, not cancelled)
-- on the SERVER; no new table.
--
-- Also fixes a latent bug carried over from migration 021: cancel_order_atomic
-- assigned an untyped CASE result to the payment_status ENUM column, which
-- Postgres rejects ("column is of type payment_status_enum but expression is
-- of type text"), so cancelling an order could fail. Now explicitly cast.
--
-- Recovery / rollback: additive only. To undo: restore the two functions
-- from migration 021 and DROP the three columns (data loss only for the
-- new e-book fields). Back up the books table before applying.
-- ====================================================================

ALTER TABLE public.books ADD COLUMN IF NOT EXISTS ebook_price NUMERIC(10,2) CHECK (ebook_price IS NULL OR ebook_price >= 0);
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS ebook_file_path TEXT;
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS ebook_preview_pages INTEGER NOT NULL DEFAULT 6 CHECK (ebook_preview_pages BETWEEN 1 AND 20);

-- Private bucket: files are only ever reached through short-lived signed
-- URLs that the server issues after verifying a paid order.
INSERT INTO storage.buckets (id, name, public)
VALUES ('ebooks', 'ebooks', false)
ON CONFLICT (id) DO UPDATE SET public = false;

DROP POLICY IF EXISTS "Admin manage ebooks" ON storage.objects;
CREATE POLICY "Admin manage ebooks" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'ebooks' AND public.is_admin())
  WITH CHECK (bucket_id = 'ebooks' AND public.is_admin());

CREATE INDEX IF NOT EXISTS idx_order_items_book_format ON public.order_items (book_id, format);

CREATE OR REPLACE FUNCTION public.create_order_transactional(
  p_order JSONB,  -- order_number, user_id, shipping_address, subtotal, discount_amount,
                  -- shipping_charge, tax_amount, total_amount, payment_method,
                  -- payment_status, order_status, coupon_code_used, referral_code_used
  p_items JSONB,  -- array of {book_id, book_title, unit_price, quantity, total_price, format, language}
  p_coupon_id TEXT DEFAULT NULL
)
RETURNS TABLE (order_id UUID, order_number TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID;
  v_item JSONB;
  v_book_id TEXT;
  v_quantity INTEGER;
  v_coupon_ok INTEGER;
BEGIN
  IF p_coupon_id IS NOT NULL THEN
    -- Atomic check + reserve: only increments (and only lets the order
    -- proceed) if the coupon is still under its usage_limit at this exact
    -- moment — closes the race where two concurrent checkouts both read
    -- "not yet exhausted" and both apply the same limited-use coupon.
    UPDATE public.coupons
    SET times_used = COALESCE(times_used, 0) + 1
    WHERE id = p_coupon_id
      AND (usage_limit IS NULL OR COALESCE(times_used, 0) < usage_limit);
    GET DIAGNOSTICS v_coupon_ok = ROW_COUNT;
    IF v_coupon_ok = 0 THEN
      RAISE EXCEPTION 'COUPON_LIMIT_REACHED:%', p_coupon_id;
    END IF;
  END IF;

  INSERT INTO public.orders (
    order_number, user_id, shipping_address, subtotal, discount_amount,
    shipping_charge, tax_amount, total_amount, payment_method,
    payment_status, order_status, coupon_code_used, referral_code_used
  )
  SELECT
    p_order->>'order_number',
    (p_order->>'user_id')::UUID,
    p_order->'shipping_address',
    (p_order->>'subtotal')::NUMERIC,
    (p_order->>'discount_amount')::NUMERIC,
    (p_order->>'shipping_charge')::NUMERIC,
    (p_order->>'tax_amount')::NUMERIC,
    (p_order->>'total_amount')::NUMERIC,
    p_order->>'payment_method',
    (p_order->>'payment_status')::payment_status_enum,
    (p_order->>'order_status')::order_status_enum,
    p_order->>'coupon_code_used',
    p_order->>'referral_code_used'
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_book_id := v_item->>'book_id';
    v_quantity := (v_item->>'quantity')::INTEGER;

    INSERT INTO public.order_items (
      order_id, book_id, book_title, unit_price, quantity, total_price, format, language
    ) VALUES (
      v_order_id, v_book_id, v_item->>'book_title',
      (v_item->>'unit_price')::NUMERIC, v_quantity,
      (v_item->>'total_price')::NUMERIC,
      v_item->>'format', v_item->>'language'
    );

    -- E-books are digital: no physical stock to decrement (migration 030).
    IF v_item->>'format' = 'PDF (E-Book)' THEN
      CONTINUE;
    END IF;

    -- Conditional, row-locked decrement: fails (and rolls back the WHOLE
    -- order via the exception below) if stock is insufficient at the
    -- moment this actually runs, even if an earlier pre-check in
    -- server.ts passed — e.g. a concurrent order for the same book beat
    -- this one to the last copies.
    UPDATE public.books
    SET stock = stock - v_quantity, updated_at = NOW()
    WHERE id = v_book_id AND stock >= v_quantity;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'INSUFFICIENT_STOCK:%', v_book_id;
    END IF;

    INSERT INTO public.inventory_movements (book_id, change_quantity, movement_type, reference_id, notes)
    VALUES (v_book_id, -v_quantity, 'ORDER_PLACED', v_order_id::TEXT,
            'Order ' || (p_order->>'order_number') || ' placed');
  END LOOP;

  INSERT INTO public.order_status_history (order_id, status, notes)
  VALUES (v_order_id, (p_order->>'order_status')::order_status_enum, 'Order created');

  RETURN QUERY SELECT v_order_id, (p_order->>'order_number');
END;
$$;

CREATE OR REPLACE FUNCTION public.cancel_order_atomic(
  p_order_id UUID,
  p_expected_statuses order_status_enum[],
  p_restore_reason TEXT,
  p_updated_by UUID DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item RECORD;
BEGIN
  UPDATE public.orders
  SET order_status = 'Cancelled',
      payment_status = CASE WHEN payment_status = 'Paid' THEN 'Refunded'::payment_status_enum ELSE 'Failed'::payment_status_enum END,
      updated_at = NOW()
  WHERE id = p_order_id AND order_status = ANY(p_expected_statuses);

  IF NOT FOUND THEN
    RETURN FALSE; -- already cancelled / already resolved elsewhere — no-op, don't double-restore
  END IF;

  FOR v_item IN SELECT book_id, quantity FROM public.order_items WHERE order_id = p_order_id AND COALESCE(format,'') <> 'PDF (E-Book)'
  LOOP
    UPDATE public.books SET stock = stock + v_item.quantity, updated_at = NOW() WHERE id = v_item.book_id;
    INSERT INTO public.inventory_movements (book_id, change_quantity, movement_type, reference_id, notes)
    VALUES (v_item.book_id, v_item.quantity, 'ORDER_CANCELLED', p_order_id::TEXT, p_restore_reason);
  END LOOP;

  INSERT INTO public.order_status_history (order_id, status, notes, updated_by)
  VALUES (p_order_id, 'Cancelled', p_restore_reason, p_updated_by);

  RETURN TRUE;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_order_transactional(JSONB, JSONB, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_order_transactional(JSONB, JSONB, TEXT) TO service_role;
REVOKE EXECUTE ON FUNCTION public.cancel_order_atomic(UUID, order_status_enum[], TEXT, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_order_atomic(UUID, order_status_enum[], TEXT, UUID) TO service_role;
