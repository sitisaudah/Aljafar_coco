import { ArrowRight, Check, ThermometerSnowflake } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Tentang VCO",
  description:
    "Mengenal Virgin Coconut Oil (VCO): proses peras dingin, perbedaan dengan minyak kelapa biasa, serta tips penyimpanan.",
};

const COMPARISON_ROWS = [
  {
    aspect: "Bahan Baku",
    vco: "100% daging kelapa segar",
    regular: "Umumnya dari kopra (kelapa kering)",
  },
  {
    aspect: "Metode Proses",
    vco: "Diperas dingin tanpa pemanasan tinggi",
    regular: "Pemurnian suhu tinggi (RBD)",
  },
  {
    aspect: "Warna & Aroma",
    vco: "Bening jernih, aroma lembut khas kelapa segar",
    regular: "Cenderung kuning pucat, aroma netral",
  },
  {
    aspect: "Penggunaan Umum",
    vco: "Konsumsi harian, campuran makanan, perawatan kulit & rambut",
    regular: "Utamanya untuk menggoreng suhu tinggi",
  },
] as const;

const STORAGE_TIPS = [
  "Simpan pada suhu ruang yang sejuk, kering, dan tidak terkena sinar matahari langsung.",
  "Tutup botol rapat-rapat setelah digunakan agar aroma tetap segar.",
  "VCO dapat memadat putih di suhu dingin (< 24°C) dan mencair kembali di suhu ruang hangat—ini sifat alami minyak kelapa murni.",
  "Periksa kode produksi dan tanggal baik digunakan sebelum pada bagian belakang kemasan.",
] as const;

export default function AboutVcoPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-16">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Tentang VCO" },
          ]}
        />

        <section className="grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.2em] text-leaf uppercase">
              Edukasi Produk
            </p>
            <h1 className="text-4xl leading-tight font-semibold text-olive sm:text-5xl">
              Mengenal Virgin Coconut Oil (VCO)
            </h1>
            <p className="text-base leading-relaxed text-ink-muted">
              Virgin Coconut Oil (VCO) adalah minyak kelapa murni yang dihasilkan
              dari ekstraksi daging kelapa segar tanpa melalui proses pemutihan,
              penghilangan bau kimiawi, maupun pemanasan berlebih.
            </p>
            <p className="text-base leading-relaxed text-ink-muted">
              Hasilnya adalah minyak yang tetap jernih dan mempertahankan aroma
              asli kelapa segar—sehingga nyaman digunakan untuk melengkapi
              kebutuhan harian di rumah.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[3/2] overflow-hidden rounded-[2rem] border border-line bg-white shadow-sm">
              <Image
                src="/images/articles/article-apa-itu-vco.jpg"
                alt="Kelapa segar dan tetesan jernih Virgin Coconut Oil"
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <section className="space-y-8 border-t border-line pt-14">
          <SectionHeading
            eyebrow="Perbandingan"
            title="Perbedaan VCO dan Minyak Kelapa Biasa"
            description="Sama-sama berasal dari buah kelapa, namun proses pengolahannya memberikan hasil yang berbeda."
          />

          <div className="overflow-x-auto rounded-3xl border border-line bg-white">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-line bg-cream/70 text-xs tracking-wider text-olive uppercase">
                <tr>
                  <th className="px-6 py-4 font-semibold">Aspek</th>
                  <th className="px-6 py-4 font-semibold">
                    Virgin Coconut Oil (VCO)
                  </th>
                  <th className="px-6 py-4 font-semibold">
                    Minyak Kelapa Biasa
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.aspect}>
                    <td className="px-6 py-4 font-medium text-ink">
                      {row.aspect}
                    </td>
                    <td className="px-6 py-4 text-olive">{row.vco}</td>
                    <td className="px-6 py-4 text-ink-muted">{row.regular}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid items-center gap-10 rounded-[2rem] border border-line bg-white p-7 sm:p-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-leaf uppercase">
              <ThermometerSnowflake className="size-4" aria-hidden />
              Tips Penyimpanan
            </p>
            <h2 className="text-2xl font-semibold text-olive sm:text-3xl">
              Cara Menyimpan VCO agar Kualitasnya Tetap Terjaga
            </h2>
            <ul className="space-y-3">
              {STORAGE_TIPS.map((tip) => (
                <li
                  key={tip}
                  className="flex items-start gap-3 text-sm leading-relaxed text-ink-muted"
                >
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-cream text-olive">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={ROUTES.products}
                className={buttonVariants({ variant: "primary" })}
              >
                Lihat Produk Aljafar Coco
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href={ROUTES.articles}
                className={buttonVariants({ variant: "outline" })}
              >
                Baca Artikel Lainnya
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-line bg-cream">
              <Image
                src="/images/articles/article-penyimpanan.jpg"
                alt="Penyimpanan botol VCO di rak kayu yang teduh"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}
