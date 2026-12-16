"use client";

import { UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setConfirmationMessage(null);

    const parsed = registerSchema.safeParse({
      fullName,
      phone,
      email,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Data tidak valid.");
      return;
    }

    registerMutation.mutate(parsed.data, {
      onSuccess: (result) => {
        if (result.requiresEmailConfirmation) {
          setConfirmationMessage(
            "Pendaftaran berhasil! Silakan periksa kotak masuk email Anda untuk memverifikasi akun sebelum masuk.",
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
        setFormError(error.message);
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
        <span className="font-medium text-ink">Nama Lengkap</span>
        <input
          type="text"
          autoComplete="name"
          required
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Masukkan nama lengkap"
          className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none"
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
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="Contoh: 081234567890"
          className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Email</span>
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

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Kata Sandi</span>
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
        <span className="font-medium text-ink">Konfirmasi Kata Sandi</span>
        <input
          type="password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="Ulangi kata sandi"
          className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none"
        />
      </label>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={registerMutation.isPending}
        className="w-full"
      >
        <UserPlus className="size-4" aria-hidden />
        {registerMutation.isPending ? "Mendaftarkan..." : "Daftar Akun"}
      </Button>
    </form>
  );
}
