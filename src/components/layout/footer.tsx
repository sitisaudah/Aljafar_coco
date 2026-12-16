import { MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/common/container";
import { BRAND_INFO, FULL_ADDRESS, getWhatsappUrl } from "@/constants/brand";
import { FOOTER_NAV, ROUTES } from "@/constants/routes";
import { SITE_CONFIG } from "@/constants/site";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-olive text-cream">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <Link
              href={ROUTES.home}
              className="inline-flex items-center rounded-2xl bg-cream px-4 py-2"
            >
              <Image
                src="/logo/aljafar-coco-logo-transparent.png"
                alt={SITE_CONFIG.name}
                width={140}
                height={62}
                className="h-11 w-auto object-contain"
              />
            </Link>

            <p className="max-w-md text-sm leading-relaxed text-cream/85">
              {BRAND_INFO.claim}
            </p>

            <div className="space-y-2.5 pt-1 text-xs text-cream/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-beige" aria-hidden />
                <span>{FULL_ADDRESS}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <ShieldCheck className="size-4 shrink-0 text-beige" aria-hidden />
                <span>
                  {BRAND_INFO.bpomNumber} · Halal {BRAND_INFO.halalNumber}
                </span>
              </p>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-4">
            {FOOTER_NAV.map((group) => (
              <div key={group.title} className="space-y-4">
                <h3 className="font-sans text-xs font-semibold tracking-[0.18em] text-beige uppercase">
                  {group.title}
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-cream/85 transition-colors hover:text-white"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="space-y-4 lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-[0.18em] text-beige uppercase">
              Info Pemesanan
            </h3>
            <p className="text-sm leading-relaxed text-cream/85">
              Hubungi kami secara langsung untuk informasi ketersediaan produk
              maupun pemesanan.
            </p>
            <div className="space-y-2 text-sm text-cream/90">
              <p>Kontak: {BRAND_INFO.contact.name}</p>
              <p>WhatsApp: {BRAND_INFO.contact.whatsappDisplay}</p>
              <p>Facebook: {BRAND_INFO.contact.facebookName}</p>
            </div>
            <a
              href={getWhatsappUrl(
                "Halo Aljafar Coco, saya ingin menanyakan informasi produk VCO.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-sm font-medium text-olive transition-colors hover:bg-beige"
            >
              <MessageCircle className="size-4" aria-hidden />
              Chat WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-cream/70 sm:flex-row">
          <p>
            &copy; 2026 {SITE_CONFIG.name}. Seluruh hak cipta dilindungi.
          </p>
          <p>Diproduksi oleh {BRAND_INFO.producer} · Buton Tengah</p>
        </div>
      </Container>
    </footer>
  );
}
