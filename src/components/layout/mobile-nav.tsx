"use client";

import { MessageCircle, ShoppingBag, User, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

import { buttonVariants } from "@/components/ui/button";
import { getWhatsappUrl } from "@/constants/brand";
import { MAIN_NAV, ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils/cn";

export interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  pathname: string;
}

export function MobileNav({ isOpen, onClose, pathname }: MobileNavProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu navigasi"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-ink/40 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="animate-slide-in-right fixed top-0 right-0 bottom-0 flex w-full max-w-xs flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <Link
            href={ROUTES.home}
            onClick={onClose}
            className="flex items-center gap-2"
          >
            <Image
              src="/logo/aljafar-coco-logo-transparent.png"
              alt="Aljafar Coco"
              width={118}
              height={52}
              className="h-10 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="rounded-full p-2 text-ink transition-colors hover:bg-beige/50"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-5" aria-label="Menu utama">
          <ul className="space-y-1">
            {MAIN_NAV.map((item) => {
              const isActive =
                item.href === ROUTES.home
                  ? pathname === ROUTES.home
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-olive text-white"
                        : "text-ink hover:bg-beige/45 hover:text-olive",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 border-t border-line pt-5">
            <p className="px-4 pb-2 text-xs font-semibold tracking-wider text-ink-muted uppercase">
              Akun &amp; Belanja
            </p>
            <ul className="space-y-1">
              <li>
                <Link
                  href={ROUTES.cart}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-ink transition-colors hover:bg-beige/45 hover:text-olive"
                >
                  <ShoppingBag className="size-4 text-olive" aria-hidden />
                  Keranjang
                </Link>
              </li>
              <li>
                <Link
                  href={ROUTES.account}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-ink transition-colors hover:bg-beige/45 hover:text-olive"
                >
                  <User className="size-4 text-olive" aria-hidden />
                  Akun &amp; Pesanan
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        <div className="border-t border-line p-5">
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
            Hubungi via WhatsApp
          </a>
        </div>
      </aside>
    </div>
  );
}
