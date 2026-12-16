-- ============================================================================
-- Aljafar Coco E-Commerce - Row Level Security (RLS) & Guard Triggers
-- Dioptimalkan sesuai supabase-postgres-best-practices:
--   1. Seluruh auth.uid() dan is_admin() dibungkus (select ...) agar InitPlan
--      hanya dievaluasi sekali per query, bukan per baris.
--   2. Tidak ada overlap multiple permissive policies per aksi.
--   3. search_path terkunci ('') pada semua fungsi SECURITY DEFINER.
-- ============================================================================

-- Helper aman untuk memeriksa apakah user saat ini adalah admin.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND role = 'admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- Guard Triggers (pertahanan berlapis di level database)
-- ----------------------------------------------------------------------------

-- 1. Cegah customer menaikkan role dirinya sendiri menjadi admin.
CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF (SELECT auth.uid()) IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Unauthorized: role cannot be modified by customer';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();

-- 2. Cegah customer mengubah status, nominal, atau verifikasi pembayaran sendiri.
CREATE OR REPLACE FUNCTION public.guard_payment_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF (SELECT auth.uid()) IS NOT NULL AND NOT public.is_admin() THEN
    IF NEW.status IS DISTINCT FROM OLD.status
      OR NEW.amount IS DISTINCT FROM OLD.amount
      OR NEW.method IS DISTINCT FROM OLD.method
      OR NEW.verified_by IS DISTINCT FROM OLD.verified_by
      OR NEW.verified_at IS DISTINCT FROM OLD.verified_at
      OR NEW.paid_at IS DISTINCT FROM OLD.paid_at
    THEN
      RAISE EXCEPTION 'Unauthorized: customers cannot modify payment status or verification fields';
    END IF;

    IF OLD.status NOT IN ('pending', 'rejected') THEN
      RAISE EXCEPTION 'Payment proof can only be updated while payment is pending or rejected';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_payments_guard_update
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.guard_payment_update();

-- ----------------------------------------------------------------------------
-- Aktifkan RLS di seluruh 15 tabel
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 1. profiles
-- ============================================================================
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = (SELECT auth.uid()) OR (SELECT public.is_admin()))
  WITH CHECK (id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

-- ============================================================================
-- 2. categories
-- ============================================================================
CREATE POLICY "categories_select_active_or_admin"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR (SELECT public.is_admin()));

CREATE POLICY "categories_admin_insert"
  ON public.categories FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "categories_admin_update"
  ON public.categories FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "categories_admin_delete"
  ON public.categories FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- ============================================================================
-- 3. products
-- ============================================================================
CREATE POLICY "products_select_active_or_admin"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR (SELECT public.is_admin()));

CREATE POLICY "products_admin_insert"
  ON public.products FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "products_admin_update"
  ON public.products FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "products_admin_delete"
  ON public.products FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- ============================================================================
-- 4. product_variants (customer TIDAK BOLEH ubah harga & stok)
-- ============================================================================
CREATE POLICY "product_variants_select_active_or_admin"
  ON public.product_variants FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR (SELECT public.is_admin()));

CREATE POLICY "product_variants_admin_insert"
  ON public.product_variants FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "product_variants_admin_update"
  ON public.product_variants FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "product_variants_admin_delete"
  ON public.product_variants FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- ============================================================================
-- 5. product_images
-- ============================================================================
CREATE POLICY "product_images_public_select"
  ON public.product_images FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "product_images_admin_insert"
  ON public.product_images FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "product_images_admin_update"
  ON public.product_images FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "product_images_admin_delete"
  ON public.product_images FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- ============================================================================
-- 6. addresses
-- ============================================================================
CREATE POLICY "addresses_select_own_or_admin"
  ON public.addresses FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

CREATE POLICY "addresses_insert_own"
  ON public.addresses FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "addresses_update_own"
  ON public.addresses FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "addresses_delete_own"
  ON public.addresses FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ============================================================================
-- 7. carts
-- ============================================================================
CREATE POLICY "carts_select_own_or_admin"
  ON public.carts FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

CREATE POLICY "carts_insert_own"
  ON public.carts FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "carts_delete_own"
  ON public.carts FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ============================================================================
-- 8. cart_items
-- ============================================================================
CREATE POLICY "cart_items_select_own_or_admin"
  ON public.cart_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id
        AND (c.user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()))
    )
  );

CREATE POLICY "cart_items_insert_own"
  ON public.cart_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id
        AND c.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "cart_items_update_own"
  ON public.cart_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id
        AND c.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id
        AND c.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "cart_items_delete_own"
  ON public.cart_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id
        AND c.user_id = (SELECT auth.uid())
    )
  );

-- ============================================================================
-- 9. orders
-- ============================================================================
CREATE POLICY "orders_select_own_or_admin"
  ON public.orders FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

CREATE POLICY "orders_admin_insert"
  ON public.orders FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "orders_admin_update"
  ON public.orders FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "orders_admin_delete"
  ON public.orders FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- ============================================================================
-- 10. order_items
-- ============================================================================
CREATE POLICY "order_items_select_own_or_admin"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND (o.user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()))
    )
  );

CREATE POLICY "order_items_admin_insert"
  ON public.order_items FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "order_items_admin_update"
  ON public.order_items FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "order_items_admin_delete"
  ON public.order_items FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- ============================================================================
-- 11. payments (tanpa overlap multiple permissive policies)
-- ============================================================================
CREATE POLICY "payments_select_own_or_admin"
  ON public.payments FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

CREATE POLICY "payments_admin_insert"
  ON public.payments FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "payments_update_owner_proof_or_admin"
  ON public.payments FOR UPDATE
  TO authenticated
  USING (
    (SELECT public.is_admin())
    OR (user_id = (SELECT auth.uid()) AND status IN ('pending', 'rejected'))
  )
  WITH CHECK (
    (SELECT public.is_admin())
    OR (user_id = (SELECT auth.uid()) AND status IN ('pending', 'rejected'))
  );

CREATE POLICY "payments_admin_delete"
  ON public.payments FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- ============================================================================
-- 12. shipments
-- ============================================================================
CREATE POLICY "shipments_select_own_or_admin"
  ON public.shipments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = shipments.order_id
        AND (o.user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()))
    )
  );

CREATE POLICY "shipments_admin_insert"
  ON public.shipments FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "shipments_admin_update"
  ON public.shipments FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "shipments_admin_delete"
  ON public.shipments FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- ============================================================================
-- 13. reviews (single permissive policy per action)
-- ============================================================================
CREATE POLICY "reviews_select_published_or_own_or_admin"
  ON public.reviews FOR SELECT
  TO anon, authenticated
  USING (
    is_published = true
    OR user_id = (SELECT auth.uid())
    OR (SELECT public.is_admin())
  );

CREATE POLICY "reviews_insert_own"
  ON public.reviews FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND is_published = false);

CREATE POLICY "reviews_update_own_or_admin"
  ON public.reviews FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()))
  WITH CHECK (
    (SELECT public.is_admin())
    OR (user_id = (SELECT auth.uid()) AND is_published = false)
  );

CREATE POLICY "reviews_delete_own_or_admin"
  ON public.reviews FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

-- ============================================================================
-- 14. articles
-- ============================================================================
CREATE POLICY "articles_select_published_or_admin"
  ON public.articles FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR (SELECT public.is_admin()));

CREATE POLICY "articles_admin_insert"
  ON public.articles FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "articles_admin_update"
  ON public.articles FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "articles_admin_delete"
  ON public.articles FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- ============================================================================
-- 15. inventory_logs (khusus admin)
-- ============================================================================
CREATE POLICY "inventory_logs_admin_select"
  ON public.inventory_logs FOR SELECT
  TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY "inventory_logs_admin_insert"
  ON public.inventory_logs FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
