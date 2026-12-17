-- ============================================================================
-- Aljafar Coco E-Commerce - Admin Atomic Operations (Stock & Payment Verification)
-- ============================================================================

-- 1. Penyesuaian stok atomik oleh admin + pencatatan otomatis ke inventory_logs
CREATE OR REPLACE FUNCTION public.admin_adjust_stock(
  p_variant_id UUID,
  p_new_stock INTEGER,
  p_change_type public.inventory_change_type DEFAULT 'manual_adjustment',
  p_note TEXT DEFAULT NULL
)
RETURNS TABLE (
  variant_id UUID,
  stock_before INTEGER,
  stock_after INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_admin_id UUID := (SELECT auth.uid());
  v_before INTEGER;
  v_delta INTEGER;
BEGIN
  IF v_admin_id IS NULL OR NOT private.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: hanya admin yang dapat mengubah stok';
  END IF;

  IF p_new_stock < 0 THEN
    RAISE EXCEPTION 'Stok tidak boleh bernilai negatif';
  END IF;

  SELECT pv.stock INTO v_before
  FROM public.product_variants pv
  WHERE pv.id = p_variant_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Varian produk tidak ditemukan';
  END IF;

  v_delta := p_new_stock - v_before;
  IF v_delta = 0 THEN
    RETURN QUERY SELECT p_variant_id, v_before, p_new_stock;
    RETURN;
  END IF;

  UPDATE public.product_variants
  SET stock = p_new_stock
  WHERE id = p_variant_id;

  INSERT INTO public.inventory_logs (
    product_variant_id,
    change_type,
    quantity_delta,
    stock_before,
    stock_after,
    note,
    created_by
  )
  VALUES (
    p_variant_id,
    p_change_type,
    v_delta,
    v_before,
    p_new_stock,
    NULLIF(trim(COALESCE(p_note, '')), ''),
    v_admin_id
  );

  RETURN QUERY SELECT p_variant_id, v_before, p_new_stock;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_adjust_stock(UUID, INTEGER, public.inventory_change_type, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_adjust_stock(UUID, INTEGER, public.inventory_change_type, TEXT) TO authenticated;

-- 2. Verifikasi pembayaran manual oleh admin (menyetujui -> paid & update order; menolak -> rejected)
CREATE OR REPLACE FUNCTION public.admin_verify_payment(
  p_payment_id UUID,
  p_decision TEXT,
  p_notes TEXT DEFAULT NULL
)
RETURNS public.payment_status
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_admin_id UUID := (SELECT auth.uid());
  v_payment RECORD;
BEGIN
  IF v_admin_id IS NULL OR NOT private.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: hanya admin yang dapat memverifikasi pembayaran';
  END IF;

  IF p_decision NOT IN ('paid', 'rejected') THEN
    RAISE EXCEPTION 'Keputusan verifikasi harus paid atau rejected';
  END IF;

  SELECT id, order_id, status
  INTO v_payment
  FROM public.payments
  WHERE id = p_payment_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Data pembayaran tidak ditemukan';
  END IF;

  IF p_decision = 'paid' THEN
    UPDATE public.payments
    SET
      status = 'paid',
      paid_at = COALESCE(paid_at, now()),
      verified_by = v_admin_id,
      verified_at = now(),
      notes = COALESCE(NULLIF(trim(COALESCE(p_notes, '')), ''), notes)
    WHERE id = v_payment.id;

    UPDATE public.orders
    SET status = 'paid'
    WHERE id = v_payment.order_id
      AND status IN ('pending', 'awaiting_payment');

    RETURN 'paid'::public.payment_status;
  ELSE
    UPDATE public.payments
    SET
      status = 'rejected',
      verified_by = v_admin_id,
      verified_at = now(),
      notes = NULLIF(trim(COALESCE(p_notes, '')), '')
    WHERE id = v_payment.id;

    RETURN 'rejected'::public.payment_status;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_verify_payment(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_verify_payment(UUID, TEXT, TEXT) TO authenticated;
