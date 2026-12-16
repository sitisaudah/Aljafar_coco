import { MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { FaqAccordion } from "@/components/common/faq-accordion";
import { SectionHeading } from "@/components/common/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { getWhatsappUrl } from "@/constants/brand";
import { FAQ_ITEMS } from "@/constants/faq";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Pertanyaan yang sering diajukan mengenai Virgin Coconut Oil (VCO) Aljafar Coco, penyimpanan, dan pemesanan.",
};

export default function FaqPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="max-w-4xl space-y-10">
        <Breadcrumb
          items={[{ label: "Beranda", href: ROUTES.home }, { label: "FAQ" }]}
        />

        <SectionHeading
          eyebrow="Bantuan"
          title="Pertanyaan yang Sering Diajukan"
          description="Temukan jawaban cepat seputar produk Virgin Coconut Oil Aljafar Coco, penyimpanan, hingga cara pemesanan."
        />

        <FaqAccordion items={FAQ_ITEMS} />

        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-line bg-white p-7 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold text-olive">
              Masih punya pertanyaan lain?
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Tim Aljafar Coco siap membantu Anda melalui WhatsApp atau halaman
              Kontak.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={getWhatsappUrl(
                "Halo Aljafar Coco, saya ingin bertanya tentang produk VCO.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "primary" })}
            >
              <MessageCircle className="size-4" aria-hidden />
              WhatsApp
            </a>
            <Link
              href={ROUTES.contact}
              className={buttonVariants({ variant: "outline" })}
            >
              Halaman Kontak
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
