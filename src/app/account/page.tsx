import { MapPin, Package, Shield, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Akun Saya",
  description: "Tampilan awal halaman akun pelanggan Aljafar Coco.",
};

const ACCOUNT_SECTIONS = [
  {
    icon: UserRound,
    title: "Profil Pelanggan",
    description:
      "Kelola nama, email, dan nomor WhatsApp Anda setelah autentikasi diaktifkan.",
  },
  {
    icon: MapPin,
    title: "Buku Alamat",
    description:
      "Simpan alamat pengiriman utama untuk mempercepat proses pemesanan.",
  },
  {
    icon: Package,
    title: "Riwayat Pesanan",
    description: "Pantau status pesanan dan riwayat belanja Anda.",
    href: ROUTES.orders,
    linkLabel: "Buka Halaman Pesanan",
  },
  {
    icon: Shield,
    title: "Keamanan Akun",
    description:
      "Pengaturan login dan kata sandi berbasis Supabase Auth akan hadir di tahap berikutnya.",
  },
] as const;

export default function AccountPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Akun Saya" },
          ]}
        />

        <SectionHeading
          eyebrow="Akun Pelanggan"
          title="Akun Saya"
          description="Tampilan awal area pelanggan Aljafar Coco. Fitur masuk dan pendaftaran akun akan diaktifkan pada tahap autentikasi."
        />

        <div className="grid gap-6 md:grid-cols-2">
          {ACCOUNT_SECTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-3xl border border-line bg-white p-7"
              >
                <div>
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-cream text-olive">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h2 className="mt-4 text-xl font-semibold text-olive">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>

                {"href" in item && (
                  <div className="mt-6">
                    <Link
                      href={item.href}
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      {item.linkLabel}
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Container>
    </main>
  );
}
