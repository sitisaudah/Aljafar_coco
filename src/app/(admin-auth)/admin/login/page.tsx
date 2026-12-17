import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Login Administrator",
  description: "Masuk ke Panel Administrator Aljafar Coco.",
};

export default function AdminLoginPage() {
  return (
    <AuthShell
      title="Login Administrator"
      description="Halaman masuk khusus administrator Aljafar Coco. Pelanggan biasa tidak dapat mengakses area ini."
      footer={
        <Link
          href={ROUTES.home}
          className="font-semibold text-olive hover:underline"
        >
          Kembali ke Beranda Toko
        </Link>
      }
    >
      <Suspense fallback={<Skeleton className="h-48 w-full rounded-2xl" />}>
        <AdminLoginForm />
      </Suspense>
    </AuthShell>
  );
}
