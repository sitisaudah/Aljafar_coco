"use client";

import { AlertTriangle, Save } from "lucide-react";
import { useMemo, useState } from "react";

import {
  TablePagination,
  TableSearchHeader,
} from "@/components/admin/data-table-controls";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useAdjustStockMutation } from "@/hooks/mutations/use-admin-mutations";
import {
  useAdminInventoryLogsQuery,
  useAdminInventoryQuery,
} from "@/hooks/queries/use-admin-queries";
import { formatRupiah } from "@/lib/utils/format";

const PAGE_SIZE = 10;

export function InventoryManager() {
  const { showToast } = useToast();
  const { data: items = [], isLoading } = useAdminInventoryQuery();
  const { data: logs = [] } = useAdminInventoryLogsQuery();
  const adjustStock = useAdjustStockMutation();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [draftStock, setDraftStock] = useState<Record<string, string>>({});
  const [draftNote, setDraftNote] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.productName.toLowerCase().includes(q) ||
        item.variantLabel.toLowerCase().includes(q) ||
        (item.sku ?? "").toLowerCase().includes(q),
    );
  }, [items, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const lowStockCount = items.filter((item) => item.stock <= 5).length;

  const handleSaveStock = (variantId: string, currentStock: number) => {
    const raw = draftStock[variantId];
    const nextStock = raw !== undefined ? Number(raw) : currentStock;
    if (Number.isNaN(nextStock) || nextStock < 0) {
      showToast({
        title: "Stok tidak valid",
        description: "Masukkan angka 0 atau lebih.",
        variant: "warning",
      });
      return;
    }

    adjustStock.mutate(
      {
        variantId,
        newStock: nextStock,
        changeType: nextStock > currentStock ? "restock" : "manual_adjustment",
        note: draftNote[variantId] || "Penyesuaian stok oleh admin",
      },
      {
        onSuccess: () => {
          showToast({
            title: "Stok diperbarui",
            description: `Stok berubah dari ${currentStock} menjadi ${nextStock} dan tercatat di riwayat.`,
            variant: "success",
          });
        },
        onError: (err) =>
          showToast({
            title: "Gagal mengubah stok",
            description: err.message,
            variant: "warning",
          }),
      },
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-olive">
          Manajemen Stok &amp; Log Inventaris
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Pantau peringatan stok menipis, ubah stok secara atomik, dan lihat
          riwayat mutasi stok.
        </p>
      </div>

      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="size-5 shrink-0 text-amber-600" aria-hidden />
          <span>
            Terdapat <strong>{lowStockCount} varian</strong> dengan stok menipis
            (&le; 5 unit). Segera lakukan restock agar tidak menghambat pesanan.
          </span>
        </div>
      )}

      <section className="space-y-4 rounded-3xl border border-line bg-white p-6">
        <TableSearchHeader
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Cari produk, ukuran, atau SKU..."
        />

        {isLoading ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : pageItems.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink-muted">
            Belum ada varian produk. Tambahkan varian di menu Produk &amp;
            Varian.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-line text-xs text-ink-muted uppercase">
                <tr>
                  <th className="py-3 pr-3">Produk &amp; Ukuran</th>
                  <th className="py-3 pr-3">SKU</th>
                  <th className="py-3 pr-3">Harga</th>
                  <th className="py-3 pr-3">Stok Baru</th>
                  <th className="py-3 pr-3">Catatan</th>
                  <th className="py-3 text-right">Simpan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {pageItems.map((item) => (
                  <tr key={item.variantId}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-ink">
                        {item.productName}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {item.variantLabel}
                        {item.stock <= 5 && (
                          <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                            Menipis
                          </span>
                        )}
                      </p>
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs text-ink-muted">
                      {item.sku || "-"}
                    </td>
                    <td className="py-3 pr-3 font-medium text-olive">
                      {formatRupiah(item.price)}
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="number"
                        min={0}
                        value={draftStock[item.variantId] ?? String(item.stock)}
                        onChange={(e) =>
                          setDraftStock((prev) => ({
                            ...prev,
                            [item.variantId]: e.target.value,
                          }))
                        }
                        className="h-9 w-24 rounded-xl border border-line bg-cream/50 px-3 text-sm font-medium focus:border-olive focus:bg-white focus:outline-none"
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="text"
                        value={draftNote[item.variantId] ?? ""}
                        onChange={(e) =>
                          setDraftNote((prev) => ({
                            ...prev,
                            [item.variantId]: e.target.value,
                          }))
                        }
                        placeholder="Catatan restock/koreksi"
                        className="h-9 w-48 rounded-xl border border-line bg-cream/50 px-3 text-xs focus:border-olive focus:bg-white focus:outline-none"
                      />
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={adjustStock.isPending}
                        onClick={() =>
                          handleSaveStock(item.variantId, item.stock)
                        }
                      >
                        <Save className="size-3.5" aria-hidden />
                        Simpan
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <TablePagination
          page={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          onPageChange={setPage}
        />
      </section>

      {/* Riwayat Perubahan Stok */}
      <section className="space-y-4 rounded-3xl border border-line bg-white p-6">
        <h2 className="text-lg font-semibold text-olive">
          Riwayat Perubahan Stok Terbaru
        </h2>

        {logs.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-muted">
            Belum ada riwayat perubahan stok.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
              <thead className="border-b border-line text-xs text-ink-muted uppercase">
                <tr>
                  <th className="py-2.5 pr-3">Produk</th>
                  <th className="py-2.5 pr-3">Tipe</th>
                  <th className="py-2.5 pr-3">Perubahan</th>
                  <th className="py-2.5 pr-3">Sebelum → Sesudah</th>
                  <th className="py-2.5">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-3 font-medium text-ink">
                      {log.productName} ({log.variantLabel})
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-ink-muted">
                      {log.changeType}
                    </td>
                    <td
                      className={
                        log.quantityDelta > 0
                          ? "py-2.5 pr-3 font-semibold text-emerald-700"
                          : "py-2.5 pr-3 font-semibold text-red-600"
                      }
                    >
                      {log.quantityDelta > 0
                        ? `+${log.quantityDelta}`
                        : log.quantityDelta}
                    </td>
                    <td className="py-2.5 pr-3 text-ink-muted">
                      {log.stockBefore} → {log.stockAfter}
                    </td>
                    <td className="py-2.5 text-xs text-ink-muted">
                      {log.note || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
