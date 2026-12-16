import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

const VCO_POINTS = [
  "Diekstrak langsung dari daging kelapa segar, bukan dari kopra kering.",
  "Tidak melalui proses pemutihan (bleaching) maupun penghilangan aroma kimiawi.",
  "Berwarna bening jernih di suhu ruang hangat dan memadat putih alami di suhu dingin.",
  "Serbaguna untuk kebutuhan dapur maupun perawatan kulit dan rambut sehari-hari.",
] as const;

export function VcoInfoSection() {
  return (
    <section className="bg-olive py-20 text-cream lg:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="space-y-5 lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.2em] text-beige uppercase">
              Tentang Virgin Coconut Oil
            </p>
            <h2 className="text-3xl leading-tight font-semibold text-white sm:text-4xl">
              Apa Itu Virgin Coconut Oil (VCO)?
            </h2>
            <p className="text-base leading-relaxed text-cream/85">
              Virgin Coconut Oil adalah minyak kelapa murni yang diperoleh dari
              daging buah kelapa segar melalui proses pengolahan minimal tanpa
              pemanasan berlebih. Hasilnya adalah minyak yang tetap menjaga
              aroma lembut serta karakter alami buah kelapa.
            </p>
            <div className="pt-2">
              <Link
                href={ROUTES.aboutVco}
                className={buttonVariants({ variant: "light" })}
              >
                Baca Panduan Lengkap VCO
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </Reveal>

          <Reveal delayMs={120} className="lg:col-span-6">
            <div className="rounded-3xl border border-white/15 bg-forest/70 p-7 sm:p-9">
              <h3 className="text-xl font-semibold text-white">
                Karakteristik Utama VCO Murni
              </h3>
              <ul className="mt-6 space-y-4">
                {VCO_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-cream/90">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-beige text-olive">
                      <Check className="size-3.5" aria-hidden />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
