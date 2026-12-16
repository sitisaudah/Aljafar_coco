import { Droplet, Heart, Sparkles, Utensils } from "lucide-react";
import Image from "next/image";

import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";

const USAGE_IDEAS = [
  {
    icon: Droplet,
    title: "Konsumsi Harian",
    description:
      "Dapat dikonsumsi langsung sesuai kebutuhan atau disesuaikan dengan pola makan harian Anda.",
  },
  {
    icon: Utensils,
    title: "Campuran Makanan & Minuman",
    description:
      "Tambahkan pada salad, oatmeal, smoothie, atau hidangan hangat untuk sentuhan aroma kelapa alami.",
  },
  {
    icon: Sparkles,
    title: "Perawatan Kulit",
    description:
      "Oleskan tipis pada kulit yang kering sebagai pelembap alami maupun minyak pijat yang lembut.",
  },
  {
    icon: Heart,
    title: "Perawatan Rambut",
    description:
      "Gunakan secukupnya pada ujung rambut sebelum keramas untuk membantu menjaga kelembutan rambut.",
  },
] as const;

export function UsageSection() {
  return (
    <section className="border-y border-line/70 bg-white/70 py-20 lg:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="order-2 lg:order-1 lg:col-span-5">
            <div className="relative aspect-[3/2] overflow-hidden rounded-[2rem] border border-line bg-cream shadow-sm lg:aspect-[4/5]">
              <Image
                src="/images/sections/usage.jpg"
                alt="Penggunaan Virgin Coconut Oil dengan sendok kayu dan handuk katun"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delayMs={120} className="order-1 space-y-8 lg:order-2 lg:col-span-7">
            <SectionHeading
              eyebrow="Cara Penggunaan"
              title="Satu Botol Alami untuk Beragam Kebutuhan"
              description="Aljafar Coco VCO dapat melengkapi rutinitas dapur maupun perawatan tubuh harian secara praktis."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              {USAGE_IDEAS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-line bg-cream/60 p-5"
                  >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-white text-olive shadow-2xs">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 font-sans text-base font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
