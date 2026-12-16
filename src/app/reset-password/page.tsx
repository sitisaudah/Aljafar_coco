import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Atur Ulang Kata Sandi",
  description: "Tetapkan kata sandi baru untuk akun Aljafar Coco Anda.",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Atur Ulang Kata Sandi"
      description="Masukkan kata sandi baru untuk akun Anda."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
