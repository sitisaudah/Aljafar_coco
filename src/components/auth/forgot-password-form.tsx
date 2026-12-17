"use client";

import { Mail } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { mapAuthErrorMessage } from "@/features/auth/utils/auth-error-messages";
import { useForgotPasswordMutation } from "@/hooks/mutations/use-auth-mutations";
import { forgotPasswordSchema } from "@/lib/validations/auth";

export function ForgotPasswordForm() {
  const forgotMutation = useForgotPasswordMutation();
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Email tidak valid.");
      return;
    }

    forgotMutation.mutate(parsed.data, {
      onSuccess: () => setSent(true),
      onError: (error) => setFormError(mapAuthErrorMessage(error, "reset")),
    });
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-olive/25 bg-cream/70 p-5 text-center text-sm leading-relaxed text-ink">
        Jika email <strong>{email}</strong> terdaftar, kami telah mengirimkan
        tautan untuk mengatur ulang kata sandi Anda. Silakan cek kotak masuk
        atau folder spam.
      </div>
    );
  }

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
        <span className="font-medium text-ink">Email Terdaftar</span>
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nama@email.com"
          className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none"
        />
      </label>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={forgotMutation.isPending}
        className="w-full"
      >
        <Mail className="size-4" aria-hidden />
        {forgotMutation.isPending ? "Mengirim..." : "Kirim Tautan Reset"}
      </Button>
    </form>
  );
}
