import { MapPin, MessageCircle, Phone, UserRound } from "lucide-react";
import type { Metadata } from "next";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { ContactForm } from "@/components/common/contact-form";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { BRAND_INFO, FULL_ADDRESS, getWhatsappUrl } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Hubungi Aljafar Coco untuk informasi produk Virgin Coconut Oil (VCO), ketersediaan, dan pemesanan langsung.",
};

export default function ContactPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Kontak" },
          ]}
        />

        <SectionHeading
          eyebrow="Hubungi Kami"
          title="Kami Siap Membantu Anda"
          description="Untuk pertanyaan mengenai produk Aljafar Coco VCO, ketersediaan stok, atau pemesanan langsung, hubungi kontak resmi kami di bawah ini."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-line bg-white p-7 space-y-5">
              <h2 className="text-xl font-semibold text-olive">
                Informasi Kontak Resmi
              </h2>

              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-cream text-olive">
                    <UserRound className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-xs text-ink-muted">Kontak Pemesanan</p>
                    <p className="font-medium text-ink">
                      {BRAND_INFO.contact.name}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-cream text-olive">
                    <Phone className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-xs text-ink-muted">WhatsApp</p>
                    <p className="font-medium text-ink">
                      {BRAND_INFO.contact.whatsappDisplay}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-cream text-olive">
                    <MessageCircle className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-xs text-ink-muted">Facebook</p>
                    <p className="font-medium text-ink">
                      {BRAND_INFO.contact.facebookName}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-cream text-olive">
                    <MapPin className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-xs text-ink-muted">Alamat Produksi</p>
                    <p className="leading-relaxed font-medium text-ink">
                      {FULL_ADDRESS}
                    </p>
                  </div>
                </li>
              </ul>

              <a
                href={getWhatsappUrl(
                  "Halo Aljafar Coco, saya ingin bertanya tentang produk VCO.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: "primary",
                  className: "w-full",
                })}
              >
                <MessageCircle className="size-4" aria-hidden />
                Chat Langsung via WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </Container>
    </main>
  );
}
