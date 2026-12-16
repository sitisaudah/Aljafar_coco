-- ============================================================================
-- Skrip Verifikasi RLS (Jalankan di Supabase SQL Editor setelah migrasi)
-- Menggunakan BEGIN ... ROLLBACK agar tidak meninggalkan data uji.
-- ============================================================================

BEGIN;

-- 1. Pastikan seluruh 15 tabel mengaktifkan RLS
DO $$
DECLARE
  missing_rls TEXT;
BEGIN
  SELECT string_agg(tablename, ', ')
  INTO missing_rls
  FROM pg_tables
  WHERE schemaname = 'public'
    AND tablename IN (
      'profiles', 'categories', 'products', 'product_variants', 'product_images',
      'addresses', 'carts', 'cart_items', 'orders', 'order_items',
      'payments', 'shipments', 'reviews', 'articles', 'inventory_logs'
    )
    AND rowsecurity = false;

  IF missing_rls IS NOT NULL THEN
    RAISE EXCEPTION 'Tabel tanpa RLS: %', missing_rls;
  END IF;
END $$;

-- 2. Pastikan seluruh 4 bucket Storage tersedia dan payment-proofs bersifat private
DO $$
DECLARE
  bucket_count INTEGER;
  proofs_is_public BOOLEAN;
BEGIN
  SELECT count(*) INTO bucket_count
  FROM storage.buckets
  WHERE id IN ('product-images', 'article-images', 'review-images', 'payment-proofs');

  IF bucket_count <> 4 THEN
    RAISE EXCEPTION 'Jumlah bucket tidak lengkap: % (harus 4)', bucket_count;
  END IF;

  SELECT public INTO proofs_is_public
  FROM storage.buckets
  WHERE id = 'payment-proofs';

  IF proofs_is_public THEN
    RAISE EXCEPTION 'Bucket payment-proofs tidak boleh public!';
  END IF;
END $$;

-- 3. Pastikan constraint stok negatif ditolak
DO $$
DECLARE
  v_prod_id UUID;
BEGIN
  INSERT INTO public.products (name, slug) VALUES ('Test VCO', 'test-vco-rls')
  RETURNING id INTO v_prod_id;

  BEGIN
    INSERT INTO public.product_variants (product_id, label, price, stock)
    VALUES (v_prod_id, '100 ml', 50000, -1);
    RAISE EXCEPTION 'Constraint stok >= 0 gagal!';
  EXCEPTION WHEN check_violation THEN
    -- Diharapkan gagal oleh constraint
    NULL;
  END;
END $$;

ROLLBACK;
