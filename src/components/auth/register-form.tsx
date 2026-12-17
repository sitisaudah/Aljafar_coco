"use client";

import { AlertCircle, Loader2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { mapAuthErrorMessage } from "@/features/auth/utils/auth-error-messages";
import { useRegisterMutation } from "@/hooks/mutations/use-auth-mutations";
import { registerSchema } from "@/lib/validations/auth";

export function RegisterForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const registerMutation = useRegisterMutation();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    null,
  );

  const clearError = () => {
    if (formError) setFormError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setConfirmationMessage(null);

    const parsed = registerSchema.safeParse({
      fullName,
      phone,
      email: email.trim(),
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Periksa kembali data pendaftaran.");
      return;
    }

    registerMutation.mutate(parsed.data, {
      onSuccess: (result) => {
        if (result.requiresEmailConfirmation) {
          setConfirmationMessage(
            "Pendaftaran berhasil! Silakan periksa kotak masuk email kamu untuk memverifikasi akun sebelum masuk.",
          );
          return;
        }

        showToast({
          title: "Akun berhasil dibuat",
          description: "Selamat datang di Aljafar Coco.",
          variant: "success",
        });
        router.push(ROUTES.account);
        router.refresh();
      },
      onError: (error) => {
        setFormError(mapAuthErrorMessage(error, "register"));
      },
    });
  };

  if (confirmationMessage) {
    return (
      <div className="space-y-4 rounded-2xl border border-olive/25 bg-cream/70 p-5 text-center text-sm text-ink">
        <p className="leading-relaxed">{confirmationMessage}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-700 sm:text-sm"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{formError}</span>
        </div>
      )}

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Nama Lengkap</span>
        <input
          type="text"
          autoComplete="name"
          required
          value={fullName}
          onChange={(event) => {
            setFullName(event.target.value);
            clearError();
          }}
          placeholder="Masukkan nama lengkap"
          className="h-12 w-full rounded-xl border border-line bg-cream/50 px-4 text-base text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none sm:h-11 sm:text-sm"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">
          Nomor WhatsApp{" "}
          <span className="font-normal text-ink-muted">(opsional)</span>
        </span>
        <input
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value);
            clearError();
          }}
          placeholder="Contoh: 081234567890"
          className="h-12 w-full rounded-xl border border-line bg-cream/50 px-4 text-base text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none sm:h-11 sm:text-sm"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Email</span>
        <input
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearError();
          }}
          placeholder="nama@email.com"
          className="h-12 w-full rounded-xl border border-line bg-cream/50 px-4 text-base text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none sm:h-11 sm:text-sm"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Kata Sandi</span>
        <input
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError();
          }}
          placeholder="Minimal 8 karakter"
          className="h-12 w-full rounded-xl border border-line bg-cream/50 px-4 text-base text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none sm:h-11 sm:text-sm"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Konfirmasi Kata Sandi</span>
        <input
          type="password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            clearError();
          }}
          placeholder="Ulangi kata sandi"
          className="h-12 w-full rounded-xl border border-line bg-cream/50 px-4 text-base text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none sm:h-11 sm:text-sm"
        />
      </label>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={registerMutation.isPending}
        className="min-h-[50px] w-full text-base font-semibold sm:text-sm"
      >
        {registerMutation.isPending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <UserPlus className="size-4" aria-hidden />
        )}
        <span>
          {registerMutation.isPending ? "Mendaftarkan..." : "Daftar Akun"}
        </span>
      </Button>
    </form>
  );
}
