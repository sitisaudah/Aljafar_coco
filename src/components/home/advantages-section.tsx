import { Droplets, ShieldCheck, Snowflake, Sparkles } from "lucide-react";

import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { BRAND_INFO } from "@/constants/brand";

const ADVANTAGES = [
  {
    icon: Droplets,
    title: "100% Daging Kelapa Murni",
    description:
      "Komposisi murni 100% Virgin Coconut Oil tanpa campuran minyak lain, pengawet, atau pewangi tambahan.",
  },
  {
    icon: Snowflake,
    title: "Diperas Dingin Tanpa Pemanasan",
    description:
      "Proses ekstraksi tanpa pemanasan tinggi membantu mempertahankan kejernihan serta karakter alami kelapa.",
  },
  {
    icon: Sparkles,
    title: "Kesegaran & Aroma Asli Kelapa",
    description:
      "Menghasilkan minyak yang bening dengan aroma kelapa segar yang lembut dan nyaman digunakan setiap hari.",
  },
  {
    icon: ShieldCheck,
    title: "Terdaftar BPOM & Halal",
    description: `Dilengkapi nomor izin edar ${BRAND_INFO.bpomNumber} dan sertifikasi Halal Indonesia (${BRAND_INFO.halalNumber}).`,
  },
] as const;

export function AdvantagesSection() {
  return (
    <section className="py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Keunggulan Produk"
            title="Mengapa Memilih Aljafar Coco"
            description="Setiap botol dirancang dengan perhatian penuh terhadap kemurnian bahan baku dan kebersihan proses."
            align="center"
          />
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delayMs={index * 70}>
                <div className="flex h-full flex-col rounded-3xl border border-line bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-leaf/50 hover:shadow-sm">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-cream text-olive">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
