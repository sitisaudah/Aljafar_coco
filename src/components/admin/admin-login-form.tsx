"use client";

import { ShieldCheck } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { mapAuthErrorMessage } from "@/features/auth/utils/auth-error-messages";
import {
  fetchClientAuthState,
  logoutUser,
} from "@/features/auth/services/auth-service";
import { useLoginMutation } from "@/hooks/mutations/use-auth-mutations";
import { loginSchema } from "@/lib/validations/auth";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const loginMutation = useLoginMutation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const rawNext = searchParams.get("next");
  const nextPath =
    rawNext && rawNext.startsWith("/admin") ? rawNext : ROUTES.admin;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Data tidak valid.");
      return;
    }

    loginMutation.mutate(parsed.data, {
      onSuccess: async () => {
        const state = await fetchClientAuthState();
        if (state.profile?.role !== "admin") {
          await logoutUser();
          setFormError(
            "Akses ditolak: akun ini tidak memiliki kewenangan administrator.",
          );
          return;
        }

        showToast({
          title: "Login admin berhasil",
          description: "Selamat datang di Panel Administrator Aljafar Coco.",
          variant: "success",
        });
        router.push(nextPath);
        router.refresh();
      },
      onError: (err) => setFormError(mapAuthErrorMessage(err, "login")),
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
        <span className="font-medium text-ink">Email Administrator</span>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="admin@aljafarcoco.com"
          className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Kata Sandi</span>
        <input
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Masukkan kata sandi"
          className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
        />
      </label>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={loginMutation.isPending}
        className="w-full"
      >
        <ShieldCheck className="size-4" aria-hidden />
        {loginMutation.isPending ? "Memverifikasi..." : "Masuk sebagai Admin"}
      </Button>
    </form>
  );
}
