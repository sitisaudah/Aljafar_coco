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
      <Navbar />
      <div className="flex flex-1 flex-col">{children}</div>
      <Footer />
    </>
  );
}
