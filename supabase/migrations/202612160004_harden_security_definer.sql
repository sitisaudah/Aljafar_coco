-- ============================================================================
-- Aljafar Coco E-Commerce - Security Hardening for SECURITY DEFINER Functions
-- Menghilangkan eksposur RPC untuk fungsi internal & trigger.
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS private;

REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated;

-- Pindahkan helper is_admin() ke schema private (tidak diekspos PostgREST API)
CREATE OR REPLACE FUNCTION private.is_admin()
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

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_admin() TO anon, authenticated;

-- Cabut izin eksekusi RPC langsung pada fungsi-fungsi trigger
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.prevent_role_self_escalation() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.guard_payment_update() FROM PUBLIC, anon, authenticated;

-- Perbarui trigger guard agar memanggil private.is_admin()
CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF (SELECT auth.uid()) IS NOT NULL AND NOT private.is_admin() THEN
      RAISE EXCEPTION 'Unauthorized: role cannot be modified by customer';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.guard_payment_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF (SELECT auth.uid()) IS NOT NULL AND NOT private.is_admin() THEN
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

REVOKE EXECUTE ON FUNCTION public.prevent_role_self_escalation() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.guard_payment_update() FROM PUBLIC, anon, authenticated;

-- Cabut akses publik pada public.is_admin() lalu arahkan seluruh policy ke private.is_admin()
-- (public.is_admin dipertahankan hanya untuk internal atau dihapus setelah policy dipindah)
DO $$
DECLARE
  pol RECORD;
  new_qual TEXT;
  new_with_check TEXT;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname, qual, with_check
    FROM pg_policies
    WHERE schemaname IN ('public', 'storage')
      AND (
        COALESCE(qual, '') LIKE '%is_admin%'
        OR COALESCE(with_check, '') LIKE '%is_admin%'
      )
  LOOP
    new_qual := regexp_replace(pol.qual, '(public\.)?is_admin\(\)', 'private.is_admin()', 'g');
    new_with_check := regexp_replace(pol.with_check, '(public\.)?is_admin\(\)', 'private.is_admin()', 'g');

    IF new_qual IS NOT NULL AND new_with_check IS NOT NULL THEN
      EXECUTE format(
        'ALTER POLICY %I ON %I.%I USING (%s) WITH CHECK (%s)',
        pol.policyname, pol.schemaname, pol.tablename, new_qual, new_with_check
      );
    ELSIF new_qual IS NOT NULL THEN
      EXECUTE format(
        'ALTER POLICY %I ON %I.%I USING (%s)',
        pol.policyname, pol.schemaname, pol.tablename, new_qual
      );
    ELSIF new_with_check IS NOT NULL THEN
      EXECUTE format(
        'ALTER POLICY %I ON %I.%I WITH CHECK (%s)',
        pol.policyname, pol.schemaname, pol.tablename, new_with_check
      );
    END IF;
  END LOOP;
END $$;

DROP FUNCTION IF EXISTS public.is_admin();
