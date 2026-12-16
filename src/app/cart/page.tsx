import { ArrowRight, MessageCircle, ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { getWhatsappUrl } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Keranjang Belanja",
  description: "Tampilan awal halaman keranjang belanja Aljafar Coco.",
};

export default function CartPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Keranjang" },
          ]}
        />

        <SectionHeading
          eyebrow="Belanja"
          title="Keranjang Belanja"
          description="Tampilan awal halaman keranjang. Fitur penambahan item dan perhitungan total akan diaktifkan pada tahap transaksi."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <section className="flex flex-col items-center justify-center rounded-3xl border border-line bg-white px-6 py-16 text-center lg:col-span-8">
            <span className="flex size-16 items-center justify-center rounded-full bg-cream text-olive">
              <ShoppingBag className="size-7" aria-hidden />
            </span>
            <h2 className="mt-5 text-2xl font-semibold text-ink">
              Keranjang Anda Masih Kosong
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
              Jelajahi katalog Virgin Coconut Oil Aljafar Coco terlebih dahulu,
              atau pesan secara langsung melalui WhatsApp resmi kami.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href={ROUTES.products}
                className={buttonVariants({ variant: "primary" })}
              >
                Jelajahi Produk
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a
                href={getWhatsappUrl(
                  "Halo Aljafar Coco, saya ingin memesan produk VCO.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline" })}
              >
                <MessageCircle className="size-4" aria-hidden />
                Pesan via WhatsApp
              </a>
            </div>
          </section>

          <aside className="rounded-3xl border border-line bg-white p-6 lg:col-span-4">
            <h2 className="text-lg font-semibold text-olive">
              Ringkasan Pesanan
            </h2>
            <dl className="mt-5 space-y-3 border-y border-line/70 py-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Jumlah Item</dt>
                <dd className="font-medium text-ink">0</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Subtotal</dt>
                <dd className="font-medium text-ink">—</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Pengiriman</dt>
                <dd className="text-xs text-ink-muted">Dihitung saat checkout</dd>
              </div>
            </dl>

            <div className="mt-5 space-y-3">
              <Link
                href={ROUTES.checkout}
                className={buttonVariants({
                  variant: "secondary",
                  className: "w-full",
                })}
              >
                Lihat Pratinjau Checkout
              </Link>
              <p className="text-center text-xs text-ink-muted">
                Sistem transaksi online akan aktif di tahap pengembangan
                berikutnya.
              </p>
            </div>
          </aside>
        </div>
      </Container>
    </main>
  );
}
