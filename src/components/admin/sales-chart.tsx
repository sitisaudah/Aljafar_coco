import type { SalesSeriesPoint } from "@/features/admin/services/admin-dashboard-service";
import { formatRupiah } from "@/lib/utils/format";

export function SalesChart({
  data,
  title = "Grafik Penjualan",
}: {
  data: SalesSeriesPoint[];
  title?: string;
}) {
  const maxRevenue = Math.max(1, ...data.map((d) => d.revenue));

  return (
    <div className="rounded-3xl border border-line bg-white p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-olive">{title}</h2>
        <span className="text-xs text-ink-muted">
          Maks: {formatRupiah(maxRevenue === 1 ? 0 : maxRevenue)}
        </span>
      </div>

      {data.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-muted">
          Belum ada data penjualan pada periode ini.
        </p>
      ) : (
        <div className="mt-6 flex h-52 items-end gap-2 sm:gap-4">
          {data.map((point) => {
            const heightPct =
              point.revenue > 0
                ? Math.max(8, Math.round((point.revenue / maxRevenue) * 100))
                : 3;
            return (
              <div
                key={point.label}
                className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <div className="relative flex h-full w-full items-end justify-center">
                  <div
                    title={`${point.label}: ${formatRupiah(point.revenue)} (${point.transactions} transaksi)`}
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-12 rounded-t-xl bg-olive/85 transition-all duration-300 group-hover:bg-forest"
                  />
                </div>
                <span className="text-[11px] font-medium text-ink-muted">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
