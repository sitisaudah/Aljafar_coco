"use client";

import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";
import Link from "next/link";

import { SalesChart } from "@/components/admin/sales-chart";
import { StatCard } from "@/components/admin/stat-card";
import { OrderStatusBadge } from "@/components/orders/order-status-badges";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/routes";
import { useAdminDashboardQuery } from "@/hooks/queries/use-admin-queries";
import { formatRupiah } from "@/lib/utils/format";

export function DashboardClient() {
  const { data, isLoading, isError, error, refetch } = useAdminDashboardQuery();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>
        <Skeleton className="h-72 rounded-3xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
        <p>{error instanceof Error ? error.message : "Gagal memuat dashboard."}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          className="mt-3 bg-white"
        >
          Coba Lagi
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-olive">Dashboard</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Ringkasan performa toko Aljafar Coco langsung dari database Supabase.
          </p>
        </div>
        <Link
          href={ROUTES.adminReports}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-olive hover:underline"
        >
          Lihat Laporan Lengkap
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Pendapatan"
          value={formatRupiah(data.totalRevenue)}
          helper="Dari pesanan terbayar hingga selesai"
          icon={<Banknote className="size-5" aria-hidden />}
        />
        <StatCard
          label="Total Pesanan"
          value={String(data.totalOrders)}
          helper="Seluruh transaksi masuk"
          icon={<ShoppingBag className="size-5" aria-hidden />}
          accent="forest"
        />
        <StatCard
          label="Total Produk"
          value={String(data.totalProducts)}
          helper="Produk terdaftar di katalog"
          icon={<Package className="size-5" aria-hidden />}
        />
        <StatCard
          label="Total Pelanggan"
          value={String(data.totalCustomers)}
          helper="Akun pelanggan terdaftar"
          icon={<Users className="size-5" aria-hidden />}
          accent="forest"
        />
      </div>

      {/* Grafik & Produk Terlaris */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SalesChart
            data={data.salesSeries}
            title="Grafik Penjualan 7 Hari Terakhir"
          />
        </div>

        <section className="rounded-3xl border border-line bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-semibold text-olive">Produk Terlaris</h2>
          {data.topProducts.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">
              Belum ada produk terjual.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line/70 text-sm">
              {data.topProducts.map((item) => (
                <li
                  key={`${item.productName}-${item.variantLabel}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">
                      {item.productName}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {item.variantLabel} · {item.quantitySold} terjual
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold text-olive">
                    {formatRupiah(item.revenue)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Pesanan Terbaru & Ringkasan Stok Menipis */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-3xl border border-line bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-olive">Pesanan Terbaru</h2>
            <Link
              href={ROUTES.adminOrders}
              className="text-xs font-medium text-olive hover:underline"
            >
              Kelola Semua
            </Link>
          </div>

          {data.recentOrders.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">
              Belum ada pesanan masuk.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead className="border-b border-line text-xs text-ink-muted uppercase">
                  <tr>
                    <th className="py-2.5 pr-3">No. Pesanan</th>
                    <th className="py-2.5 pr-3">Pelanggan</th>
                    <th className="py-2.5 pr-3">Total</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {data.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3 pr-3 font-mono text-xs font-semibold text-olive">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 pr-3 text-ink">{order.customerName}</td>
                      <td className="py-3 pr-3 font-medium text-ink">
                        {formatRupiah(order.totalAmount)}
                      </td>
                      <td className="py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-line bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-olive">
              <AlertTriangle className="size-4 text-amber-600" aria-hidden />
              Ringkasan Stok Menipis
            </h2>
            <Link
              href={ROUTES.adminInventory}
              className="text-xs font-medium text-olive hover:underline"
            >
              Kelola Stok
            </Link>
          </div>

          {data.lowStockItems.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">
              Semua stok varian dalam kondisi aman (&gt; 5 unit).
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line/70 text-sm">
              {data.lowStockItems.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-medium text-ink">{item.productName}</p>
                    <p className="text-xs text-ink-muted">{item.variantLabel}</p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                    Sisa {item.stock}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
