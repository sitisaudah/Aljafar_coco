"use client";

import {
  BarChart3,
  Boxes,
  CreditCard,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { useToast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { useLogoutMutation } from "@/hooks/mutations/use-auth-mutations";
import { cn } from "@/lib/utils/cn";

const ADMIN_NAV = [
  { label: "Dashboard", href: ROUTES.admin, icon: LayoutDashboard },
  { label: "Produk & Varian", href: ROUTES.adminProducts, icon: Package },
  { label: "Stok & Log", href: ROUTES.adminInventory, icon: Boxes },
  { label: "Pesanan", href: ROUTES.adminOrders, icon: ShoppingBag },
  { label: "Pembayaran", href: ROUTES.adminPayments, icon: CreditCard },
  { label: "Pelanggan", href: ROUTES.adminCustomers, icon: Users },
  { label: "Ulasan", href: ROUTES.adminReviews, icon: MessageSquare },
  { label: "Artikel", href: ROUTES.adminArticles, icon: FileText },
  { label: "Laporan Penjualan", href: ROUTES.adminReports, icon: BarChart3 },
] as const;

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: {
  adminName: string;
  adminEmail: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const logoutMutation = useLogoutMutation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        showToast({
          title: "Berhasil keluar",
          description: "Sesi administrator telah diakhiri.",
          variant: "info",
        });
        router.push(ROUTES.adminLogin);
        router.refresh();
      },
    });
  };

  const navContent = (
    <div className="flex h-full flex-col bg-olive text-cream">
      <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
        <Link
          href={ROUTES.admin}
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5 rounded-2xl bg-cream px-3 py-1.5"
        >
          <Image
            src="/logo/aljafar-coco-logo-transparent.png"
            alt="Aljafar Coco Admin"
            width={108}
            height={48}
            className="h-9 w-auto object-contain"
          />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Tutup sidebar"
          className="rounded-full p-1.5 text-cream/80 hover:bg-white/10 lg:hidden"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Menu admin">
        <ul className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === ROUTES.admin
                ? pathname === ROUTES.admin
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-cream text-olive shadow-xs"
                      : "text-cream/85 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="space-y-2 border-t border-white/15 p-4 text-xs">
        <div className="rounded-2xl bg-forest/70 px-3.5 py-2.5">
          <p className="truncate font-semibold text-white">{adminName}</p>
          <p className="truncate text-cream/75">{adminEmail}</p>
        </div>

        <Link
          href={ROUTES.home}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-cream/85 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="size-4" aria-hidden />
          Lihat Website Toko
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-cream/85 transition-colors hover:bg-red-500/20 hover:text-white"
        >
          <LogOut className="size-4" aria-hidden />
          {logoutMutation.isPending ? "Keluar..." : "Keluar"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream text-ink">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-ink/45 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-68 max-w-[82vw] shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu admin"
              className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-line text-ink hover:bg-cream lg:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>
            <p className="text-xs font-semibold tracking-[0.18em] text-leaf uppercase">
              Panel Administrator · Aljafar Coco
            </p>
          </div>

          <span className="rounded-full bg-olive/10 px-3 py-1 text-xs font-semibold text-olive">
            ADMIN
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
