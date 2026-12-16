"use client";

import {
  AlertCircle,
  ArrowRight,
  LogIn,
  PackageSearch,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  OrderStatusBadge,
  PaymentStatusBadge,
  ShipmentStatusBadge,
} from "@/components/orders/order-status-badges";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/routes";
import { useAuthQuery } from "@/hooks/queries/use-auth-query";
import { useOrdersQuery } from "@/hooks/queries/use-orders-query";
import { cn } from "@/lib/utils/cn";
import { formatRupiah } from "@/lib/utils/format";
import type { OrderStatus } from "@/types/database.types";

const FILTER_TABS: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "awaiting_payment", label: "Menunggu Pembayaran" },
  { value: "processing", label: "Diproses" },
  { value: "shipped", label: "Dikirim" },
  { value: "completed", label: "Selesai" },
];

export function OrdersClient() {
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const { data: auth, isLoading: authLoading } = useAuthQuery();
  const {
    data: orders = [],
    isLoading: ordersLoading,
    isError,
    error,
    refetch,
  } = useOrdersQuery(Boolean(auth?.user));

  if (authLoading || (auth?.user && ordersLoading)) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 rounded-3xl" />
        <Skeleton className="h-28 rounded-3xl" />
      </div>
    );
  }

  if (!auth?.user) {
    return (
      <div className="rounded-3xl border border-line bg-white px-6 py-16 text-center">
        <h2 className="text-2xl font-semibold text-ink">
          Masuk untuk Melihat Pesanan Anda
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          Riwayat transaksi, status pembayaran, dan nomor resi pengiriman hanya
          dapat dilihat oleh pemilik akun.
        </p>
        <div className="mt-6">
          <Link
            href={`${ROUTES.login}?next=${ROUTES.orders}`}
            className={buttonVariants({ variant: "primary", size: "lg" })}
          >
            <LogIn className="size-4" aria-hidden />
            Masuk
          </Link>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center rounded-3xl border border-red-200 bg-red-50/70 px-6 py-12 text-center"
      >
        <AlertCircle className="size-7 text-red-600" aria-hidden />
        <h2 className="mt-3 text-lg font-semibold text-red-900">
          Gagal memuat riwayat pesanan
        </h2>
        <p className="mt-1 text-sm text-red-700">
          {error instanceof Error ? error.message : "Terjadi kesalahan."}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          className="mt-4 bg-white"
        >
          Coba Lagi
        </Button>
      </div>
    );
  }

  const filtered =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setStatusFilter(tab.value)}
            className={cn(
              "cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition-colors",
              statusFilter === tab.value
                ? "bg-olive text-white"
                : "border border-line bg-white text-ink-muted hover:border-olive/50 hover:text-ink",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-3xl border border-line bg-white px-6 py-16 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-cream text-olive">
            <PackageSearch className="size-7" aria-hidden />
          </span>
          <h2 className="mt-5 text-2xl font-semibold text-ink">
            Belum Ada Pesanan
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            Pesanan yang Anda buat akan muncul di sini lengkap dengan status
            pembayaran dan pengiriman.
          </p>
          <div className="mt-7">
            <Link
              href={ROUTES.products}
              className={buttonVariants({ variant: "primary" })}
            >
              Mulai Belanja
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <article
              key={order.id}
              className="rounded-3xl border border-line bg-white p-6 transition-colors hover:border-olive/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-4">
                <div>
                  <p className="text-xs text-ink-muted">Nomor Pesanan</p>
                  <p className="font-mono text-sm font-semibold text-olive">
                    {order.orderNumber}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                  <ShipmentStatusBadge status={order.shipmentStatus} />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1 text-sm">
                  <p className="text-ink-muted">
                    Total Pembayaran:{" "}
                    <strong className="font-semibold text-ink">
                      {formatRupiah(order.totalAmount)}
                    </strong>
                  </p>
                  {order.trackingNumber && (
                    <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                      <Truck className="size-3.5 text-olive" aria-hidden />
                      Resi:{" "}
                      <span className="font-mono font-medium text-ink">
                        {order.trackingNumber}
                      </span>
                    </p>
                  )}
                </div>

                <Link
                  href={ROUTES.orderDetail(order.id)}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Lihat Detail
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
