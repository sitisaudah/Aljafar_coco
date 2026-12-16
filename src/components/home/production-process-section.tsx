import Image from "next/image";

import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Pemilihan Kelapa Segar",
    description:
      "Menggunakan 100% daging kelapa pilihan yang segar agar menghasilkan minyak yang jernih dan harum.",
  },
  {
    step: "02",
    title: "Pemarutan & Ekstraksi Santan",
    description:
      "Daging kelapa diparut secara higienis dan diperas dingin tanpa pemanasan.",
  },
  {
    step: "03",
    title: "Pemisahan Alami Tanpa Pemanasan",
    description:
      "Minyak dipisahkan secara alami agar aroma asli kelapa dan kualitasnya tetap terjaga.",
  },
  {
    step: "04",
    title: "Penyaringan & Pengemasan Higienis",
    description:
      "Minyak bening disaring dengan teliti dan dikemas rapi dalam botol berlabel kode produksi resmi.",
  },
] as const;

export function ProductionProcessSection() {
  return (
    <section className="py-20 lg:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="space-y-8 lg:col-span-6">
            <SectionHeading
              eyebrow="Proses Produksi"
              title="Diolah Cermat dengan Metode Peras Dingin"
              description="Tanpa pemanasan berlebih, tanpa pemutih, dan tanpa bahan tambahan agar kesegaran kelapa tetap utuh."
            />

            <ol className="space-y-5">
              {PROCESS_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="flex gap-4 rounded-2xl border border-line/80 bg-white p-5"
                >
                  <span className="font-display text-xl font-semibold text-leaf">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-sans text-base font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delayMs={120} className="lg:col-span-6">
            <div className="relative aspect-[3/2] overflow-hidden rounded-[2rem] border border-line bg-beige/30 shadow-sm lg:aspect-[4/5]">
              <Image
                src="/images/sections/process.jpg"
                alt="Daging kelapa parut segar dan santan alami dalam mangkuk keramik"
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
