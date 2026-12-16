import { ArrowLeft, CreditCard, MapPin, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Tampilan awal halaman checkout Aljafar Coco.",
};

export default function CheckoutPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Keranjang", href: ROUTES.cart },
            { label: "Checkout" },
          ]}
        />

        <SectionHeading
          eyebrow="Pratinjau Transaksi"
          title="Checkout Pesanan"
          description="Struktur awal halaman checkout. Proses pembayaran dan integrasi pengiriman akan diaktifkan pada tahap berikutnya."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <section className="rounded-3xl border border-line bg-white p-6 sm:p-7">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-olive">
                <MapPin className="size-4" aria-hidden />
                1. Alamat Pengiriman
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-ink-muted">
                    Nama Penerima
                  </span>
                  <div className="flex h-11 items-center rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink-muted">
                    Tersedia saat fitur transaksi aktif
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-ink-muted">
                    Nomor Telepon / WhatsApp
                  </span>
                  <div className="flex h-11 items-center rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink-muted">
                    08xx xxxx xxxx
                  </div>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-medium text-ink-muted">
                    Alamat Lengkap
                  </span>
                  <div className="flex h-20 items-start rounded-xl border border-line bg-cream/50 p-4 text-sm text-ink-muted">
                    Jalan, Kelurahan/Desa, Kecamatan, Kota/Kabupaten, Kode Pos
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-line bg-white p-6 sm:p-7">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-olive">
                <Truck className="size-4" aria-hidden />
                2. Metode Pengiriman
              </h2>
              <p className="mt-3 text-sm text-ink-muted">
                Pilihan kurir dan estimasi ongkos kirim akan ditampilkan secara
                otomatis setelah alamat pengiriman terhubung ke sistem.
              </p>
            </section>

            <section className="rounded-3xl border border-line bg-white p-6 sm:p-7">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-olive">
                <CreditCard className="size-4" aria-hidden />
                3. Metode Pembayaran
              </h2>
              <p className="mt-3 text-sm text-ink-muted">
                Integrasi metode pembayaran belum diaktifkan pada tahap UI/UX
                ini.
              </p>
            </section>
          </div>

          <aside className="lg:col-span-5">
            <div className="sticky top-28 space-y-5 rounded-3xl border border-line bg-white p-6 sm:p-7">
              <h2 className="text-lg font-semibold text-olive">
                Ringkasan Checkout
              </h2>

              <div className="rounded-2xl bg-cream/70 p-4 text-sm text-ink-muted">
                Belum ada item di keranjang.
              </div>

              <dl className="space-y-2.5 border-y border-line/70 py-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Subtotal Produk</dt>
                  <dd className="font-medium text-ink">—</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Ongkos Kirim</dt>
                  <dd className="font-medium text-ink">—</dd>
                </div>
                <div className="flex justify-between pt-2 text-base font-semibold text-olive">
                  <dt>Total Pembayaran</dt>
                  <dd>—</dd>
                </div>
              </dl>

              <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-olive"
                  aria-hidden
                />
                <span>
                  Halaman ini merupakan pratinjau tampilan awal. Tombol
                  pembayaran akan diaktifkan setelah integrasi backend selesai.
                </span>
              </p>

              <Link
                href={ROUTES.cart}
                className={buttonVariants({
                  variant: "outline",
                  className: "w-full",
                })}
              >
                <ArrowLeft className="size-4" aria-hidden />
                Kembali ke Keranjang
              </Link>
            </div>
          </aside>
        </div>
      </Container>
    </main>
  );
}
