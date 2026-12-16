import { ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { buttonVariants } from "@/components/ui/button";
import { BRAND_INFO, FULL_ADDRESS } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";

export function BrandIntroSection() {
  return (
    <section className="py-20 lg:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] border border-line bg-beige/30 shadow-sm">
              <Image
                src="/images/sections/about-coconut.jpg"
                alt="Kebun kelapa alami di Sulawesi Tenggara"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div className="absolute right-4 bottom-4 left-4 rounded-2xl bg-cream/92 p-4 backdrop-blur-xs">
                <p className="flex items-start gap-2 text-xs leading-relaxed text-ink">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-olive"
                    aria-hidden
                  />
                  <span>{FULL_ADDRESS}</span>
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={120} className="space-y-6 lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.2em] text-leaf uppercase">
              Pengenalan Aljafar Coco
            </p>
            <h2 className="text-3xl leading-tight font-semibold text-olive sm:text-4xl">
              Dihadirkan dari Kekayaan Kelapa Nusantara untuk Keseharian Anda
            </h2>
            <p className="text-base leading-relaxed text-ink-muted">
              Aljafar Coco adalah brand lokal dari Desa Balobone, Buton Tengah,
              Sulawesi Tenggara yang berfokus pada produksi Virgin Coconut Oil
              (VCO) berkualitas. Kami menjaga setiap tahapan pengolahan agar
              karakter asli daging kelapa murni tetap utuh.
            </p>
            <p className="text-base leading-relaxed text-ink-muted">
              Dengan proses peras dingin tanpa pemanasan, Aljafar Coco
              menghasilkan minyak kelapa yang bening, segar, dan memiliki aroma
              alami kelapa—tanpa tambahan bahan kimia maupun pengawet.
            </p>

            <div className="grid gap-4 border-y border-line py-6 sm:grid-cols-3">
              <div>
                <p className="font-display text-2xl font-semibold text-olive">
                  100%
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Daging kelapa murni
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-olive">
                  Cold Process
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Diperas dingin tanpa pemanasan
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-olive">
                  Resmi
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  BPOM RI MD &amp; Halal Indonesia
                </p>
              </div>
            </div>

            <div className="pt-1">
              <Link
                href={ROUTES.about}
                className={buttonVariants({ variant: "outline" })}
              >
                Kenali {BRAND_INFO.producer} Lebih Dekat
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
