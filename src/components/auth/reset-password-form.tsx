"use client";

import { KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { mapAuthErrorMessage } from "@/features/auth/utils/auth-error-messages";
import { useResetPasswordMutation } from "@/hooks/mutations/use-auth-mutations";
import { resetPasswordSchema } from "@/lib/validations/auth";

export function ResetPasswordForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const resetMutation = useResetPasswordMutation();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Data tidak valid.");
      return;
    }

    resetMutation.mutate(parsed.data, {
      onSuccess: () => {
        showToast({
          title: "Kata sandi diperbarui",
          description: "Anda kini dapat menggunakan kata sandi baru.",
          variant: "success",
        });
        router.push(ROUTES.account);
        router.refresh();
      },
      onError: (error) => setFormError(mapAuthErrorMessage(error, "reset")),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          {formError}
        </div>
      )}

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Kata Sandi Baru</span>
        <input
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Minimal 8 karakter"
          className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Konfirmasi Kata Sandi Baru</span>
        <input
          type="password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="Ulangi kata sandi baru"
          className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none"
        />
      </label>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={resetMutation.isPending}
        className="w-full"
      >
        <KeyRound className="size-4" aria-hidden />
        {resetMutation.isPending ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
      </Button>
    </form>
  );
}
