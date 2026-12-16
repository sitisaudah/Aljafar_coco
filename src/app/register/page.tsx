import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Daftar Akun",
  description: "Buat akun pelanggan Aljafar Coco.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Buat Akun Pelanggan"
      description="Daftar gratis untuk menyimpan alamat pengiriman dan memantau pesanan Anda."
      footer={
        <p>
          Sudah punya akun?{" "}
          <Link
            href={ROUTES.login}
            className="font-semibold text-olive hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
