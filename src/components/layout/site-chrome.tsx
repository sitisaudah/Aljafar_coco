"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ROUTES } from "@/constants/routes";

/**
 * Menampilkan Navbar & Footer storefront di semua halaman publik/customer,
 * dan menyembunyikannya otomatis saat berada di area `/admin/*`.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdminArea = pathname.startsWith(ROUTES.admin);

  if (isAdminArea) {
    return <div className="flex flex-1 flex-col">{children}</div>;
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-olive focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>
      <Navbar />
      <div id="main-content" className="flex flex-1 flex-col">
        {children}
      </div>
      <Footer />
    </>
  );
}
