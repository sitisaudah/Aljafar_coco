"use client";

import { LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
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

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Data tidak valid.");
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
        setFormError(error.message);
      },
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

      <div className="space-y-1.5 text-sm">
        <div className="flex items-center justify-between">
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
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Masukkan kata sandi"
          className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none"
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={loginMutation.isPending}
        className="w-full"
      >
        <LogIn className="size-4" aria-hidden />
        {loginMutation.isPending ? "Memproses..." : "Masuk"}
      </Button>
    </form>
  );
}
