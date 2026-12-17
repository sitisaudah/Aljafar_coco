"use client";

import { Banknote, Download, ShoppingBag } from "lucide-react";
import { useState } from "react";

import { SalesChart } from "@/components/admin/sales-chart";
import { StatCard } from "@/components/admin/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useAdminSalesReportQuery } from "@/hooks/queries/use-admin-queries";
import { cn } from "@/lib/utils/cn";
import { formatRupiah } from "@/lib/utils/format";

export function ReportsManager() {
  const { showToast } = useToast();
  const [from, setFrom] = useState("2026-01-01");
  const [to, setTo] = useState("2026-12-31");
  const [periodView, setPeriodView] = useState<"daily" | "monthly">("daily");

  const { data, isLoading } = useAdminSalesReportQuery(from, to);

  const handleExportCsv = () => {
    if (!data || data.transactions.length === 0) {
      showToast({
        title: "Tidak ada data untuk diexport",
        variant: "info",
      });
      return;
    }

    const header = [
      "Nomor Pesanan",
      "Tanggal",
      "Pelanggan",
      "Status",
      "Total (IDR)",
    ];
    const rows = data.transactions.map((t) => [
      t.orderNumber,
      t.createdAt.slice(0, 10),
      `"${t.customerName.replace(/"/g, '""')}"`,
      t.status,
      String(t.totalAmount),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-penjualan-aljafar-coco-${from}-sd-${to}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    showToast({
      title: "Laporan berhasil diunduh (CSV)",
      variant: "success",
    });
  };

  const chartSeries =
    periodView === "daily" ? (data?.daily ?? []) : (data?.monthly ?? []);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-olive">
            Laporan Penjualan
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Analisis pendapatan harian dan bulanan, produk terlaris, serta
            export CSV.
          </p>
        </div>

        <Button variant="primary" onClick={handleExportCsv}>
          <Download className="size-4" aria-hidden />
          Export Laporan (CSV)
        </Button>
      </div>

      {/* Filter Tanggal & Mode */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-2">
            <span className="font-semibold text-ink-muted">Dari:</span>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="h-9 rounded-xl border border-line bg-cream/50 px-3 text-xs text-ink"
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-semibold text-ink-muted">Sampai:</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="h-9 rounded-xl border border-line bg-cream/50 px-3 text-xs text-ink"
            />
          </label>
        </div>

        <div className="inline-flex rounded-full border border-line bg-cream/60 p-1 text-xs">
          <button
            type="button"
            onClick={() => setPeriodView("daily")}
            className={cn(
              "cursor-pointer rounded-full px-4 py-1.5 font-medium transition-colors",
              periodView === "daily"
                ? "bg-olive text-white"
                : "text-ink-muted hover:text-ink",
            )}
          >
            Harian
          </button>
          <button
            type="button"
            onClick={() => setPeriodView("monthly")}
            className={cn(
              "cursor-pointer rounded-full px-4 py-1.5 font-medium transition-colors",
              periodView === "monthly"
                ? "bg-olive text-white"
                : "text-ink-muted hover:text-ink",
            )}
          >
            Bulanan
          </button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-72 rounded-3xl" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard
              label="Total Pendapatan Periode Ini"
              value={formatRupiah(data?.totalRevenue ?? 0)}
              icon={<Banknote className="size-5" aria-hidden />}
            />
            <StatCard
              label="Jumlah Transaksi"
              value={String(data?.transactionCount ?? 0)}
              icon={<ShoppingBag className="size-5" aria-hidden />}
              accent="forest"
            />
          </div>

          <SalesChart
            data={chartSeries}
            title={
              periodView === "daily"
                ? "Pendapatan Harian"
                : "Pendapatan Bulanan"
            }
          />

          <section className="rounded-3xl border border-line bg-white p-6">
            <h2 className="text-lg font-semibold text-olive">
              Produk Terlaris Periode Ini
            </h2>
            {!data || data.topProducts.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-muted">
                Belum ada transaksi terbayar pada rentang tanggal ini.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead className="border-b border-line text-xs text-ink-muted uppercase">
                    <tr>
                      <th className="py-2.5 pr-3">Produk</th>
                      <th className="py-2.5 pr-3">Varian</th>
                      <th className="py-2.5 pr-3">Terjual</th>
                      <th className="py-2.5 text-right">Pendapatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/60">
                    {data.topProducts.map((item) => (
                      <tr key={`${item.productName}-${item.variantLabel}`}>
                        <td className="py-3 pr-3 font-medium text-ink">
                          {item.productName}
                        </td>
                        <td className="py-3 pr-3 text-ink-muted">
                          {item.variantLabel}
                        </td>
                        <td className="py-3 pr-3">{item.quantitySold} unit</td>
                        <td className="py-3 text-right font-semibold text-olive">
                          {formatRupiah(item.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
