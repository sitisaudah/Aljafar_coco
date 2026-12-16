import { MessageSquareHeart } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

/**
 * Bagian testimoni jujur: tidak menampilkan testimoni fiktif.
 * Akan menampilkan ulasan pelanggan terverifikasi setelah data tersedia.
 */
export function TestimonialsSection() {
  return (
    <section className="py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Testimoni Pelanggan"
            title="Cerita Nyata dari Pelanggan Aljafar Coco"
            description="Kami hanya menampilkan ulasan asli dari pelanggan yang benar-benar telah mencoba Aljafar Coco VCO."
            align="center"
          />
        </Reveal>

        <Reveal delayMs={100} className="mx-auto mt-12 max-w-3xl">
          <div className="flex flex-col items-center rounded-[2rem] border border-line bg-white px-6 py-12 text-center shadow-2xs sm:px-12">
            <span className="flex size-14 items-center justify-center rounded-full bg-cream text-olive">
              <MessageSquareHeart className="size-6" aria-hidden />
            </span>
            <h3 className="mt-5 text-xl font-semibold text-ink">
              Ulasan Pelanggan Segera Ditampilkan
            </h3>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-ink-muted">
              Halaman ini disiapkan untuk memuat testimoni terverifikasi dari
              pelanggan Aljafar Coco. Sudah pernah mencoba produk kami? Bagikan
              pengalaman Anda kepada kami.
            </p>
            <div className="mt-6">
              <Link
                href={ROUTES.contact}
                className={buttonVariants({ variant: "outline" })}
              >
                Kirim Pengalaman Anda
              </Link>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
