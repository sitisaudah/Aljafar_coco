import { ArrowRight, Leaf, MapPin, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { BRAND_INFO, FULL_ADDRESS } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Mengenal Aljafar Coco, produsen Virgin Coconut Oil (VCO) murni dari Desa Balobone, Buton Tengah, Sulawesi Tenggara.",
};

const VALUES = [
  {
    title: "Kemurnian Bahan Baku",
    description:
      "Menggunakan 100% daging kelapa murni sebagai satu-satunya bahan baku tanpa campuran minyak lain.",
  },
  {
    title: "Proses Peras Dingin",
    description:
      "Diperas dingin tanpa pemanasan tinggi demi menjaga kesegaran dan aroma asli kelapa tetap alami.",
  },
  {
    title: "Transparansi & Legalitas",
    description:
      "Dilengkapi nomor BPOM RI MD dan sertifikasi Halal Indonesia yang tercantum jelas pada label kemasan.",
  },
] as const;

export default function AboutPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-16">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Tentang Kami" },
          ]}
        />

        <section className="grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-leaf uppercase">
              <Leaf className="size-3.5" aria-hidden />
              Tentang Aljafar Coco
            </p>
            <h1 className="text-4xl leading-tight font-semibold text-olive sm:text-5xl">
              Minyak Kelapa Virgin Murni dari Buton Tengah
            </h1>
            <p className="text-base leading-relaxed text-ink-muted">
              {BRAND_INFO.claim}
            </p>
            <p className="text-base leading-relaxed text-ink-muted">
              Diproduksi oleh {BRAND_INFO.producer} di {FULL_ADDRESS}, kami
              berkomitmen menghadirkan minyak kelapa virgin yang bersih, alami,
              dan dapat diandalkan untuk kebutuhan harian keluarga Indonesia.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={ROUTES.products}
                className={buttonVariants({ variant: "primary" })}
              >
                Lihat Produk Kami
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href={ROUTES.contact}
                className={buttonVariants({ variant: "outline" })}
              >
                Hubungi Kami
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] border border-line bg-white shadow-sm">
              <Image
                src="/images/sections/about-coconut.jpg"
                alt="Pohon kelapa alami di pesisir Sulawesi Tenggara"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <section className="space-y-10 border-t border-line pt-14">
          <SectionHeading
            eyebrow="Komitmen Kami"
            title="Nilai yang Kami Pegang di Setiap Botol"
          />

          <div className="grid gap-6 md:grid-cols-3">
            {VALUES.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-line bg-white p-7"
              >
                <h3 className="text-xl font-semibold text-olive">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 rounded-[2rem] border border-line bg-white p-7 sm:p-10 md:grid-cols-2">
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-leaf uppercase">
              <MapPin className="size-4" aria-hidden />
              Lokasi Produksi
            </p>
            <h2 className="text-xl font-semibold text-olive">
              {BRAND_INFO.producer}
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              {FULL_ADDRESS}
            </p>
          </div>
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-leaf uppercase">
              <ShieldCheck className="size-4" aria-hidden />
              Informasi Legalitas Resmi
            </p>
            <ul className="space-y-1.5 text-sm text-ink-muted">
              <li>
                <strong className="font-medium text-ink">BPOM:</strong>{" "}
                {BRAND_INFO.bpomNumber}
              </li>
              <li>
                <strong className="font-medium text-ink">
                  Halal Indonesia:
                </strong>{" "}
                {BRAND_INFO.halalNumber}
              </li>
              <li>
                <strong className="font-medium text-ink">Komposisi:</strong>{" "}
                {BRAND_INFO.composition}
              </li>
            </ul>
          </div>
        </section>
      </Container>
    </main>
  );
}
