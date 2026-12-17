"use client";

import { Menu, Search, ShoppingBag, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { Container } from "@/components/common/container";
import { SearchBar } from "@/components/common/search-bar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { MAIN_NAV, ROUTES } from "@/constants/routes";
import { useCartQuery } from "@/hooks/queries/use-cart-query";
import { cn } from "@/lib/utils/cn";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const { data: cart } = useCartQuery();
  const cartCount = cart?.totalQuantity ?? 0;

  const handleSearchSubmit = (value: string) => {
    const trimmed = value.trim();
    setSearchOpen(false);
    router.push(
      trimmed
        ? `${ROUTES.products}?q=${encodeURIComponent(trimmed)}`
        : ROUTES.products,
    );
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/90 backdrop-blur-md">
        <Container>
          <div className="flex h-16 items-center justify-between gap-3 sm:h-20 sm:gap-4">
            <Link
              href={ROUTES.home}
              className="flex min-w-0 shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
              aria-label="Aljafar Coco - Beranda"
            >
              <Image
                src="/logo/aljafar-coco-logo-transparent.png"
                alt="Aljafar Coco"
                width={136}
                height={60}
                loading="eager"
                className="h-10 w-auto object-contain sm:h-12"
              />
            </Link>

            <nav
              aria-label="Navigasi utama"
              className="hidden items-center gap-1 lg:flex"
            >
              {MAIN_NAV.map((item) => {
                const isActive =
                  item.href === ROUTES.home
                    ? pathname === ROUTES.home
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-olive/10 text-olive"
                        : "text-ink/85 hover:bg-beige/40 hover:text-olive",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label="Cari produk"
                aria-expanded={searchOpen}
                className={cn(
                  "flex size-10 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-beige/50 hover:text-olive",
                  searchOpen && "bg-beige/60 text-olive",
                )}
              >
                <Search className="size-[18px]" aria-hidden />
              </button>

              <Link
                href={ROUTES.account}
                aria-label="Akun saya"
                className={cn(
                  "hidden size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-beige/50 hover:text-olive sm:flex",
                  pathname === ROUTES.account && "bg-olive/10 text-olive",
                )}
              >
                <User className="size-[18px]" aria-hidden />
              </Link>

              <Link
                href={ROUTES.cart}
                aria-label="Keranjang belanja"
                className={cn(
                  "relative flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-beige/50 hover:text-olive",
                  pathname === ROUTES.cart && "bg-olive/10 text-olive",
                )}
              >
                <ShoppingBag className="size-[18px]" aria-hidden />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex min-w-4.5 items-center justify-center rounded-full bg-olive px-1 text-[10px] font-semibold text-white">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka menu navigasi"
                className="flex size-10 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-beige/50 hover:text-olive lg:hidden"
              >
                <Menu className="size-5" aria-hidden />
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="animate-fade-in border-t border-line/70 py-3">
              <SearchBar
                value={keyword}
                onChange={setKeyword}
                onSubmit={handleSearchSubmit}
                placeholder="Cari Virgin Coconut Oil, ukuran kemasan..."
              />
            </div>
          )}
        </Container>
      </header>

      <MobileNav
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        pathname={pathname}
      />
    </>
  );
}
