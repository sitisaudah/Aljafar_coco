"use client";

import { AlertCircle, Loader2, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { mapAuthErrorMessage } from "@/features/auth/utils/auth-error-messages";
import { useLoginMutation } from "@/hooks/mutations/use-auth-mutations";
import { loginSchema } from "@/lib/validations/auth";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const loginMutation = useLoginMutation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const rawNext = searchParams.get("next");
  const nextPath =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : ROUTES.account;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setFormError("Email dan kata sandi wajib diisi.");
      return;
    }

    const parsed = loginSchema.safeParse({ email: trimmedEmail, password });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      if (issue?.path[0] === "email") {
        setFormError(
          "Format email belum valid. Silakan masukkan alamat email yang benar.",
        );
      } else {
        setFormError(
          issue?.message ??
            "Email atau kata sandi yang kamu masukkan belum tepat. Silakan periksa kembali dan coba lagi.",
        );
      }
      return;
    }

    loginMutation.mutate(parsed.data, {
      onSuccess: () => {
        showToast({
          title: "Berhasil masuk",
          description: "Selamat datang kembali di Aljafar Coco.",
          variant: "success",
        });
        router.push(nextPath);
        router.refresh();
      },
      onError: (error) => {
        setFormError(mapAuthErrorMessage(error, "login"));
      },
    });
  };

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
        <span className="font-medium text-ink">Email</span>
        <input
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (formError) setFormError(null);
          }}
          placeholder="nama@email.com"
          className="h-12 w-full rounded-xl border border-line bg-cream/50 px-4 text-base text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none sm:h-11 sm:text-sm"
        />
      </label>

      <div className="space-y-1.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="login-password" className="font-medium text-ink">
            Kata Sandi
          </label>
          <Link
            href={ROUTES.forgotPassword}
            className="text-xs font-medium text-olive hover:underline"
          >
            Lupa kata sandi?
          </Link>
        </div>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (formError) setFormError(null);
          }}
          placeholder="Masukkan kata sandi"
          className="h-12 w-full rounded-xl border border-line bg-cream/50 px-4 text-base text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none sm:h-11 sm:text-sm"
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={loginMutation.isPending}
        className="min-h-[50px] w-full text-base font-semibold sm:text-sm"
      >
        {loginMutation.isPending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <LogIn className="size-4" aria-hidden />
        )}
        <span>{loginMutation.isPending ? "Memproses..." : "Masuk"}</span>
      </Button>
    </form>
  );
}
