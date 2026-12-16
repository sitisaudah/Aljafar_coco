import { ArrowRight, PackageSearch } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Pesanan Saya",
  description: "Tampilan awal halaman riwayat pesanan pelanggan Aljafar Coco.",
};

const ORDER_TABS = [
  "Semua",
  "Menunggu Pembayaran",
  "Diproses",
  "Dikirim",
  "Selesai",
] as const;

export default function OrdersPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Akun Saya", href: ROUTES.account },
            { label: "Pesanan Saya" },
          ]}
        />

        <SectionHeading
          eyebrow="Riwayat Belanja"
          title="Pesanan Saya"
          description="Tampilan awal daftar pesanan. Status pesanan Anda akan muncul di sini setelah fitur transaksi diaktifkan."
        />

        <div className="flex flex-wrap gap-2">
          {ORDER_TABS.map((tab, index) => (
            <span
              key={tab}
              className={
                index === 0
                  ? "rounded-full bg-olive px-4 py-2 text-xs font-medium text-white"
                  : "rounded-full border border-line bg-white px-4 py-2 text-xs font-medium text-ink-muted"
              }
            >
              {tab}
            </span>
          ))}
        </div>

        <section className="flex flex-col items-center justify-center rounded-3xl border border-line bg-white px-6 py-16 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-cream text-olive">
            <PackageSearch className="size-7" aria-hidden />
          </span>
          <h2 className="mt-5 text-2xl font-semibold text-ink">
            Belum Ada Pesanan
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            Saat fitur transaksi online aktif, seluruh riwayat pesanan dan nomor
            resi pengiriman Aljafar Coco akan tampil secara otomatis di halaman
            ini.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href={ROUTES.products}
              className={buttonVariants({ variant: "primary" })}
            >
              Mulai Jelajahi Produk
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href={ROUTES.account}
              className={buttonVariants({ variant: "outline" })}
            >
              Kembali ke Akun
            </Link>
          </div>
        </section>
      </Container>
    </main>
  );
}
