import { ArrowRight, Leaf, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/common/container";
import { buttonVariants } from "@/components/ui/button";
import { BRAND_INFO } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-line/70 bg-cream">
      <div className="relative min-h-[560px] lg:min-h-[640px]">
        <Image
          src="/images/hero/hero-vco.jpg"
          alt="Botol Aljafar Coco Virgin Coconut Oil 100 ml bersama buah kelapa segar"
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[72%_center] sm:object-right"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-cream via-cream/90 to-cream/25 lg:via-cream/80 lg:to-transparent"
        />

        <Container className="relative z-10 flex min-h-[560px] items-center py-16 lg:min-h-[640px] lg:py-24">
          <div className="animate-fade-up max-w-xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-olive/20 bg-white/85 px-4 py-1.5 text-xs font-medium text-olive backdrop-blur-xs">
              <Leaf className="size-3.5 text-leaf" aria-hidden />
              <span>100% Virgin Coconut Oil · Buton Tengah</span>
            </div>

            <h1 className="text-4xl leading-[1.12] font-semibold tracking-tight text-olive sm:text-5xl lg:text-6xl">
              Kemurnian Kelapa,
              <span className="block text-forest">Diperas Dingin Alami</span>
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-ink/85 sm:text-lg">
              {BRAND_INFO.claim}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={ROUTES.products}
                className={buttonVariants({ variant: "primary", size: "lg" })}
              >
                Lihat Katalog Produk
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href={ROUTES.aboutVco}
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "bg-white/70 backdrop-blur-xs",
                })}
              >
                Pelajari Tentang VCO
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-olive" aria-hidden />
                {BRAND_INFO.bpomNumber}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-olive" aria-hidden />
                Halal Indonesia {BRAND_INFO.halalNumber}
              </span>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
