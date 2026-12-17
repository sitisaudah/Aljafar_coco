"use client";

import { CheckCircle2, ExternalLink, XCircle } from "lucide-react";
import { useMemo, useState } from "react";

import {
  TablePagination,
  TableSearchHeader,
} from "@/components/admin/data-table-controls";
import { PaymentStatusBadge } from "@/components/orders/order-status-badges";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { getAdminPaymentProofUrl } from "@/features/admin/services/admin-sales-service";
import { useVerifyAdminPaymentMutation } from "@/hooks/mutations/use-admin-mutations";
import { useAdminPaymentsQuery } from "@/hooks/queries/use-admin-queries";
import { formatRupiah } from "@/lib/utils/format";

const PAGE_SIZE = 10;

export function PaymentsManager() {
  const { showToast } = useToast();
  const { data: payments = [], isLoading } = useAdminPaymentsQuery();
  const verifyPayment = useVerifyAdminPaymentMutation();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter(
      (p) =>
        p.orderNumber.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q),
    );
  }, [payments, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleOpenProof = async (storagePath: string) => {
    try {
      const url = await getAdminPaymentProofUrl(storagePath);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      showToast({
        title: "Gagal membuka bukti transfer",
        description:
          err instanceof Error ? err.message : "Tautan tidak tersedia.",
        variant: "warning",
      });
    }
  };

  const handleVerify = (paymentId: string, decision: "paid" | "rejected") => {
    verifyPayment.mutate(
      {
        paymentId,
        decision,
        notes:
          decision === "paid"
            ? "Diverifikasi lunas oleh admin"
            : "Bukti transfer ditolak oleh admin",
      },
      {
        onSuccess: () => {
          showToast({
            title:
              decision === "paid"
                ? "Pembayaran diverifikasi lunas"
                : "Pembayaran ditolak",
            variant: decision === "paid" ? "success" : "info",
          });
        },
        onError: (err) =>
          showToast({
            title: "Gagal memverifikasi pembayaran",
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
          Manajemen Pembayaran
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Tinjau bukti transfer dari bucket private dan verifikasi pembayaran
          pelanggan secara aman.
        </p>
      </div>

      <section className="space-y-4 rounded-3xl border border-line bg-white p-6">
        <TableSearchHeader
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Cari nomor pesanan, nama pelanggan, atau status..."
        />

        {isLoading ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : pageItems.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink-muted">
            Belum ada catatan pembayaran.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line text-xs text-ink-muted uppercase">
                <tr>
                  <th className="py-3 pr-3">No. Pesanan</th>
                  <th className="py-3 pr-3">Pelanggan</th>
                  <th className="py-3 pr-3">Metode</th>
                  <th className="py-3 pr-3">Nominal</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 pr-3">Bukti Transfer</th>
                  <th className="py-3 text-right">Verifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {pageItems.map((payment) => (
                  <tr key={payment.id}>
                    <td className="py-3 pr-3 font-mono text-xs font-semibold text-olive">
                      {payment.orderNumber}
                    </td>
                    <td className="py-3 pr-3 text-ink">
                      {payment.customerName}
                    </td>
                    <td className="py-3 pr-3 text-xs text-ink-muted">
                      {payment.method}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-ink">
                      {formatRupiah(payment.amount)}
                    </td>
                    <td className="py-3 pr-3">
                      <PaymentStatusBadge status={payment.status} />
                    </td>
                    <td className="py-3 pr-3">
                      {payment.proofStoragePath ? (
                        <button
                          type="button"
                          onClick={() =>
                            void handleOpenProof(payment.proofStoragePath!)
                          }
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-olive hover:underline"
                        >
                          Lihat Bukti
                          <ExternalLink className="size-3.5" aria-hidden />
                        </button>
                      ) : (
                        <span className="text-xs text-ink-muted">
                          Belum diunggah
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {payment.status !== "paid" ? (
                        <div className="inline-flex gap-1.5">
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={verifyPayment.isPending}
                            onClick={() => handleVerify(payment.id, "paid")}
                          >
                            <CheckCircle2 className="size-3.5" aria-hidden />
                            Setujui
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={verifyPayment.isPending}
                            onClick={() => handleVerify(payment.id, "rejected")}
                            className="border-red-300 text-red-700 hover:bg-red-50"
                          >
                            <XCircle className="size-3.5" aria-hidden />
                            Tolak
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-emerald-700">
                          Terverifikasi
                        </span>
                      )}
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
    </div>
  );
}
