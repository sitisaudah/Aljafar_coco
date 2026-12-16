-- ============================================================================
-- Izinkan transisi pending/rejected -> awaiting_verification saat pelanggan
-- mengunggah bukti transfer. Tetap blokir perubahan ke 'paid' atau kolom lain.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.guard_payment_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF (SELECT auth.uid()) IS NOT NULL AND NOT private.is_admin() THEN
    IF NEW.amount IS DISTINCT FROM OLD.amount
      OR NEW.method IS DISTINCT FROM OLD.method
      OR NEW.verified_by IS DISTINCT FROM OLD.verified_by
      OR NEW.verified_at IS DISTINCT FROM OLD.verified_at
      OR NEW.paid_at IS DISTINCT FROM OLD.paid_at
    THEN
      RAISE EXCEPTION 'Unauthorized: customers cannot modify payment amount or verification fields';
    END IF;

    IF OLD.status NOT IN ('pending', 'rejected') THEN
      RAISE EXCEPTION 'Payment proof can only be updated while payment is pending or rejected';
    END IF;

    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF NOT (
        NEW.status = 'awaiting_verification'
        AND NEW.proof_storage_path IS NOT NULL
        AND length(trim(NEW.proof_storage_path)) > 0
      ) THEN
        RAISE EXCEPTION 'Unauthorized: customers cannot set payment status to %', NEW.status;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.guard_payment_update() FROM PUBLIC, anon, authenticated;
