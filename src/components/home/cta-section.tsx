import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { buttonVariants } from "@/components/ui/button";
import { getWhatsappUrl } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";

export function CtaSection() {
  return (
    <section className="py-20 lg:py-24">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.25rem] bg-olive px-7 py-14 text-cream sm:px-14 lg:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-leaf/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-beige/15 blur-3xl"
            />

            <div className="relative z-10 mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold tracking-[0.2em] text-beige uppercase">
                Mulai Belanja
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
                Hadirkan Aljafar Coco VCO di Rumah Anda
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-cream/85 sm:text-base">
                Jelajahi detail produk Virgin Coconut Oil kami atau hubungi tim
                Aljafar Coco secara langsung untuk informasi pemesanan dan
                ketersediaan stok.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={ROUTES.products}
                  className={buttonVariants({ variant: "light", size: "lg" })}
                >
                  Jelajahi Produk
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <a
                  href={getWhatsappUrl(
                    "Halo Aljafar Coco, saya ingin bertanya tentang pemesanan VCO.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className:
                      "border-cream/40 text-cream hover:border-cream hover:bg-white/10",
                  })}
                >
                  <MessageCircle className="size-4" aria-hidden />
                  Pesan via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
