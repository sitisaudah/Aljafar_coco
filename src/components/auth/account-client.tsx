"use client";

import {
  LogIn,
  LogOut,
  Package,
  Save,
  ShieldCheck,
  UserPlus,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import {
  useLogoutMutation,
  useUpdateProfileMutation,
} from "@/hooks/mutations/use-auth-mutations";
import { useAuthQuery } from "@/hooks/queries/use-auth-query";
import { isSupabaseConfigured } from "@/lib/env";
import { updateProfileSchema } from "@/lib/validations/auth";
import type { ProfileRow } from "@/types/database.types";

function ProfileForm({
  profile,
  email,
}: {
  profile: ProfileRow | null;
  email: string;
}) {
  const { showToast } = useToast();
  const updateProfile = useUpdateProfileMutation();
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = updateProfileSchema.safeParse({ fullName, phone });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Data tidak valid.");
      return;
    }

    updateProfile.mutate(parsed.data, {
      onSuccess: () => {
        showToast({
          title: "Profil diperbarui",
          description: "Perubahan data profil Anda berhasil disimpan.",
          variant: "success",
        });
      },
      onError: (error) => setFormError(error.message),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border border-line bg-white p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-olive">Profil Saya</h2>
        <span className="rounded-full bg-olive/10 px-3 py-1 text-xs font-semibold text-olive uppercase">
          Role: {profile?.role ?? "customer"}
        </span>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          {formError}
        </div>
      )}

      <div className="space-y-1.5 text-sm">
        <span className="font-medium text-ink">Email</span>
        <div className="flex h-11 items-center rounded-xl border border-line bg-cream/60 px-4 text-sm text-ink-muted">
          {email}
        </div>
      </div>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Nama Lengkap</span>
        <input
          type="text"
          required
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-ink">Nomor WhatsApp</span>
        <input
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="Contoh: 081234567890"
          className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
        />
      </label>

      <Button
        type="submit"
        variant="primary"
        disabled={updateProfile.isPending}
      >
        <Save className="size-4" aria-hidden />
        {updateProfile.isPending ? "Menyimpan..." : "Simpan Perubahan"}
      </Button>
    </form>
  );
}

export function AccountClient() {
  const router = useRouter();
  const { showToast } = useToast();
  const { data, isLoading } = useAuthQuery();
  const logoutMutation = useLogoutMutation();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        showToast({
          title: "Berhasil keluar",
          description: "Sesi akun Anda telah berakhir.",
          variant: "info",
        });
        router.refresh();
      },
      onError: (error) => {
        showToast({
          title: "Gagal keluar",
          description: error.message,
          variant: "warning",
        });
      },
    });
  };

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  if (!data?.user) {
    return (
      <div className="rounded-3xl border border-line bg-white px-6 py-14 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-cream text-olive">
          <UserRound className="size-7" aria-hidden />
        </span>
        <h2 className="mt-5 text-2xl font-semibold text-ink">
          Masuk untuk Mengelola Akun Anda
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          {isSupabaseConfigured
            ? "Silakan masuk atau buat akun pelanggan Aljafar Coco untuk mengelola profil, alamat pengiriman, dan riwayat pesanan."
            : "Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di file .env.local untuk mengaktifkan login dan registrasi."}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href={ROUTES.login}
            className={buttonVariants({ variant: "primary", size: "lg" })}
          >
            <LogIn className="size-4" aria-hidden />
            Masuk
          </Link>
          <Link
            href={ROUTES.register}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <UserPlus className="size-4" aria-hidden />
            Daftar Pelanggan
          </Link>
        </div>
      </div>
    );
  }

  const isAdmin = data.profile?.role === "admin";

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <ProfileForm
          key={data.profile?.updated_at ?? data.user.id}
          profile={data.profile}
          email={data.user.email ?? "-"}
        />
      </div>

      <div className="space-y-5 lg:col-span-5">
        {isAdmin && (
          <div className="rounded-3xl border border-olive/30 bg-olive/5 p-6">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-olive uppercase">
              <ShieldCheck className="size-4" aria-hidden />
              Akses Administrator
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              Akun Anda memiliki role admin terverifikasi di server.
            </p>
            <div className="mt-4">
              <Link
                href={ROUTES.admin}
                className={buttonVariants({ variant: "primary", size: "sm" })}
              >
                Buka Panel Admin
              </Link>
            </div>
          </div>
        )}

        <div className="rounded-3xl border border-line bg-white p-6 space-y-4">
          <h2 className="text-lg font-semibold text-olive">Menu Akun</h2>
          <div className="flex flex-col gap-2.5">
            <Link
              href={ROUTES.orders}
              className={buttonVariants({
                variant: "outline",
                className: "w-full justify-start",
              })}
            >
              <Package className="size-4" aria-hidden />
              Riwayat Pesanan Saya
            </Link>
            <Button
              variant="ghost"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="w-full justify-start text-red-700 hover:bg-red-50 hover:text-red-800"
            >
              <LogOut className="size-4" aria-hidden />
              {logoutMutation.isPending ? "Keluar..." : "Keluar dari Akun"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
