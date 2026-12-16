-- ============================================================================
-- Aljafar Coco E-Commerce - Atomic Checkout, Payment Proof & Verified Reviews
-- ============================================================================

-- 1. Kolom idempotency_key untuk mencegah pesanan ganda dari request berulang
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_user_idempotency_key
  ON public.orders(user_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

-- 2. Kolom kesiapan integrasi Midtrans pada tabel payments
ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS midtrans_order_id TEXT,
  ADD COLUMN IF NOT EXISTS midtrans_snap_token TEXT,
  ADD COLUMN IF NOT EXISTS midtrans_redirect_url TEXT,
  ADD COLUMN IF NOT EXISTS gateway_payload JSONB;

CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_midtrans_order_id
  ON public.payments(midtrans_order_id)
  WHERE midtrans_order_id IS NOT NULL;

-- 3. Perketat RLS INSERT pada reviews: hanya pelanggan dengan pesanan 'completed'
--    yang memuat produk tersebut yang boleh menulis ulasan.
DROP POLICY IF EXISTS "reviews_insert_own" ON public.reviews;

CREATE POLICY "reviews_insert_verified_buyer"
  ON public.reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND is_published = false
    AND order_id IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.orders o
      JOIN public.order_items oi ON oi.order_id = o.id
      WHERE o.id = reviews.order_id
        AND o.user_id = (SELECT auth.uid())
        AND o.status = 'completed'
        AND oi.product_id = reviews.product_id
    )
  );

-- 4. Fungsi checkout atomik (validasi stok & harga dari DB, kurangi stok,
--    buat order + order_items snapshot + payment + shipment, bersihkan cart)
CREATE OR REPLACE FUNCTION public.create_order_from_cart(
  p_idempotency_key TEXT,
  p_shipping_address JSONB,
  p_payment_method TEXT DEFAULT 'bank_transfer',
  p_shipping_cost INTEGER DEFAULT 0,
  p_notes TEXT DEFAULT NULL
)
RETURNS TABLE (
  order_id UUID,
  order_number TEXT,
  total_amount INTEGER,
  status public.order_status
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := (SELECT auth.uid());
  v_cart_id UUID;
  v_existing RECORD;
  v_order_id UUID;
  v_order_number TEXT;
  v_subtotal INTEGER := 0;
  v_total INTEGER := 0;
  v_item_count INTEGER := 0;
  v_item RECORD;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: silakan masuk terlebih dahulu';
  END IF;

  IF p_idempotency_key IS NULL OR length(trim(p_idempotency_key)) < 8 THEN
    RAISE EXCEPTION 'Idempotency key tidak valid';
  END IF;

  IF p_shipping_cost < 0 THEN
    RAISE EXCEPTION 'Ongkos kirim tidak boleh negatif';
  END IF;

  IF p_payment_method NOT IN ('bank_transfer', 'midtrans') THEN
    RAISE EXCEPTION 'Metode pembayaran tidak didukung';
  END IF;

  -- Kunci per user + idempotency key agar request paralel tidak menggandakan pesanan
  PERFORM pg_advisory_xact_lock(hashtext(v_user_id::text || ':' || p_idempotency_key));

  SELECT o.id, o.order_number, o.total_amount, o.status
  INTO v_existing
  FROM public.orders o
  WHERE o.user_id = v_user_id
    AND o.idempotency_key = p_idempotency_key;

  IF FOUND THEN
    RETURN QUERY SELECT v_existing.id, v_existing.order_number, v_existing.total_amount, v_existing.status;
    RETURN;
  END IF;

  SELECT c.id INTO v_cart_id
  FROM public.carts c
  WHERE c.user_id = v_user_id
  FOR UPDATE;

  IF v_cart_id IS NULL THEN
    RAISE EXCEPTION 'Keranjang belanja tidak ditemukan';
  END IF;

  -- Validasi & kunci seluruh varian secara terurut (cegah deadlock)
  FOR v_item IN
    SELECT
      ci.id AS cart_item_id,
      ci.quantity,
      pv.id AS variant_id,
      pv.product_id,
      pv.label AS variant_label,
      pv.price AS variant_price,
      pv.stock AS variant_stock,
      pv.is_active AS variant_active,
      p.name AS product_name,
      p.is_active AS product_active
    FROM public.cart_items ci
    JOIN public.product_variants pv ON pv.id = ci.product_variant_id
    JOIN public.products p ON p.id = pv.product_id
    WHERE ci.cart_id = v_cart_id
    ORDER BY pv.id ASC
    FOR UPDATE OF pv
  LOOP
    v_item_count := v_item_count + 1;

    IF NOT v_item.product_active OR NOT v_item.variant_active THEN
      RAISE EXCEPTION 'Produk "%" (%) sudah tidak tersedia', v_item.product_name, v_item.variant_label;
    END IF;

    IF v_item.quantity <= 0 THEN
      RAISE EXCEPTION 'Jumlah produk tidak valid';
    END IF;

    IF v_item.variant_stock < v_item.quantity THEN
      RAISE EXCEPTION 'Stok "%" (%) tidak mencukupi (tersisa %)', v_item.product_name, v_item.variant_label, v_item.variant_stock;
    END IF;

    v_subtotal := v_subtotal + (v_item.variant_price * v_item.quantity);
  END LOOP;

  IF v_item_count = 0 THEN
    RAISE EXCEPTION 'Keranjang belanja Anda masih kosong';
  END IF;

  v_total := v_subtotal + p_shipping_cost;
  v_order_number := 'AJC-' || to_char(now() AT TIME ZONE 'Asia/Makassar', 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  INSERT INTO public.orders (
    order_number,
    user_id,
    status,
    subtotal,
    shipping_cost,
    discount_amount,
    total_amount,
    shipping_address_snapshot,
    notes,
    idempotency_key
  )
  VALUES (
    v_order_number,
    v_user_id,
    'awaiting_payment',
    v_subtotal,
    p_shipping_cost,
    0,
    v_total,
    p_shipping_address,
    NULLIF(trim(COALESCE(p_notes, '')), ''),
    p_idempotency_key
  )
  RETURNING id INTO v_order_id;

  -- Simpan snapshot order_items, kurangi stok secara atomik, dan catat inventory_logs
  FOR v_item IN
    SELECT
      ci.quantity,
      pv.id AS variant_id,
      pv.product_id,
      pv.label AS variant_label,
      pv.price AS variant_price,
      pv.stock AS variant_stock,
      p.name AS product_name
    FROM public.cart_items ci
    JOIN public.product_variants pv ON pv.id = ci.product_variant_id
    JOIN public.products p ON p.id = pv.product_id
    WHERE ci.cart_id = v_cart_id
    ORDER BY pv.id ASC
  LOOP
    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_variant_id,
      product_name_snapshot,
      variant_label_snapshot,
      unit_price_snapshot,
      quantity,
      line_total
    )
    VALUES (
      v_order_id,
      v_item.product_id,
      v_item.variant_id,
      v_item.product_name,
      v_item.variant_label,
      v_item.variant_price,
      v_item.quantity,
      v_item.variant_price * v_item.quantity
    );

    UPDATE public.product_variants
    SET stock = stock - v_item.quantity
    WHERE id = v_item.variant_id;

    INSERT INTO public.inventory_logs (
      product_variant_id,
      change_type,
      quantity_delta,
      stock_before,
      stock_after,
      reference_order_id,
      note,
      created_by
    )
    VALUES (
      v_item.variant_id,
      'order_deduction',
      -v_item.quantity,
      v_item.variant_stock,
      v_item.variant_stock - v_item.quantity,
      v_order_id,
      'Pengurangan stok otomatis dari pesanan ' || v_order_number,
      v_user_id
    );
  END LOOP;

  -- Buat catatan pembayaran (status awal selalu 'pending') & pengiriman
  INSERT INTO public.payments (
    order_id,
    user_id,
    method,
    amount,
    status,
    midtrans_order_id
  )
  VALUES (
    v_order_id,
    v_user_id,
    p_payment_method,
    v_total,
    'pending',
    CASE WHEN p_payment_method = 'midtrans' THEN v_order_number ELSE NULL END
  );

  INSERT INTO public.shipments (order_id, status)
  VALUES (v_order_id, 'pending');

  -- Kosongkan keranjang pelanggan
  DELETE FROM public.cart_items WHERE cart_id = v_cart_id;

  RETURN QUERY SELECT v_order_id, v_order_number, v_total, 'awaiting_payment'::public.order_status;
END;
$$;

REVOKE ALL ON FUNCTION public.create_order_from_cart(TEXT, JSONB, TEXT, INTEGER, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_order_from_cart(TEXT, JSONB, TEXT, INTEGER, TEXT) TO authenticated;

-- 5. Fungsi unggah bukti transfer: hanya mengubah status ke 'awaiting_verification'
--    (TIDAK PERNAH ke 'paid'; verifikasi tetap di sisi backend/admin).
CREATE OR REPLACE FUNCTION public.submit_payment_proof(
  p_order_id UUID,
  p_proof_storage_path TEXT
)
RETURNS public.payment_status
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := (SELECT auth.uid());
  v_payment RECORD;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: silakan masuk terlebih dahulu';
  END IF;

  IF p_proof_storage_path IS NULL OR length(trim(p_proof_storage_path)) = 0 THEN
    RAISE EXCEPTION 'Path bukti transfer tidak valid';
  END IF;

  SELECT id, status
  INTO v_payment
  FROM public.payments
  WHERE order_id = p_order_id
    AND user_id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Data pembayaran tidak ditemukan';
  END IF;

  IF v_payment.status NOT IN ('pending', 'rejected') THEN
    RAISE EXCEPTION 'Bukti transfer tidak dapat diubah untuk status pembayaran saat ini';
  END IF;

  UPDATE public.payments
  SET
    proof_storage_path = p_proof_storage_path,
    status = 'awaiting_verification'
  WHERE id = v_payment.id;

  RETURN 'awaiting_verification'::public.payment_status;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_payment_proof(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_payment_proof(UUID, TEXT) TO authenticated;
