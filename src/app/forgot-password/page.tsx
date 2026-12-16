import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Lupa Kata Sandi",
  description: "Minta tautan pengaturan ulang kata sandi akun Aljafar Coco.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Lupa Kata Sandi"
      description="Masukkan email akun Anda untuk menerima tautan pengaturan ulang kata sandi."
      footer={
        <p>
          Ingat kata sandi Anda?{" "}
          <Link
            href={ROUTES.login}
            className="font-semibold text-olive hover:underline"
          >
            Kembali ke halaman masuk
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
