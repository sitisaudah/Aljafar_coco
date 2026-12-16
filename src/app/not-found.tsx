import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/common/container";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center py-20">
      <Container className="max-w-xl text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-leaf uppercase">
          404 · Halaman Tidak Ditemukan
        </p>
        <h1 className="mt-3 text-4xl font-semibold text-olive">
          Halaman yang Anda Cari Tidak Tersedia
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
          Tautan mungkin telah berubah atau halaman sudah dipindahkan. Silakan
          kembali ke beranda atau jelajahi katalog produk kami.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href={ROUTES.home}
            className={buttonVariants({ variant: "primary" })}
          >
            <ArrowLeft className="size-4" aria-hidden />
            Kembali ke Beranda
          </Link>
          <Link
            href={ROUTES.products}
            className={buttonVariants({ variant: "outline" })}
          >
            Lihat Produk
          </Link>
        </div>
      </Container>
    </main>
  );
}
