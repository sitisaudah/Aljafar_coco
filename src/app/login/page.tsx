import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun pelanggan Aljafar Coco.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Masuk ke Akun Anda"
      description="Akses profil, alamat pengiriman, dan riwayat pesanan Aljafar Coco."
      footer={
        <p>
          Belum punya akun?{" "}
          <Link
            href={ROUTES.register}
            className="font-semibold text-olive hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      }
    >
      <Suspense fallback={<Skeleton className="h-52 w-full rounded-2xl" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
