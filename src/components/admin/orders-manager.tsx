"use client";

import { Eye, Save, X } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";

import {
  TablePagination,
  TableSearchHeader,
} from "@/components/admin/data-table-controls";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  ShipmentStatusBadge,
} from "@/components/orders/order-status-badges";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import type { AdminOrderRow } from "@/features/admin/services/admin-sales-service";
import { useUpdateAdminOrderMutation } from "@/hooks/mutations/use-admin-mutations";
import { useAdminOrdersQuery } from "@/hooks/queries/use-admin-queries";
import { formatRupiah } from "@/lib/utils/format";
import type { OrderStatus, ShipmentStatus } from "@/types/database.types";

const PAGE_SIZE = 10;

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "awaiting_payment",
  "paid",
  "processing",
  "shipped",
  "completed",
  "cancelled",
];

const SHIPMENT_STATUS_OPTIONS: ShipmentStatus[] = [
  "pending",
  "packed",
  "shipped",
  "in_transit",
  "delivered",
  "returned",
];

export function OrdersManager() {
  const { showToast } = useToast();
  const { data: orders = [], isLoading } = useAdminOrdersQuery();
  const updateOrder = useUpdateAdminOrderMutation();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [page, setPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(null);
  const [orderStatus, setOrderStatus] = useState<OrderStatus>("processing");
  const [shipmentStatus, setShipmentStatus] =
    useState<ShipmentStatus>("pending");
  const [courier, setCourier] = useState("");
  const [service, setService] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        (order.trackingNumber ?? "").toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const openOrder = (order: AdminOrderRow) => {
    setSelectedOrder(order);
    setOrderStatus(order.status);
    setShipmentStatus(order.shipmentStatus);
    setCourier(order.courier ?? "");
    setService(order.service ?? "");
    setTrackingNumber(order.trackingNumber ?? "");
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedOrder) return;

    updateOrder.mutate(
      {
        orderId: selectedOrder.id,
        orderStatus,
        shipmentStatus,
        courier,
        service,
        trackingNumber,
      },
      {
        onSuccess: () => {
          setSelectedOrder(null);
          showToast({
            title: "Pesanan & pengiriman diperbarui",
            description: `Status pesanan ${selectedOrder.orderNumber} berhasil disimpan.`,
            variant: "success",
          });
        },
        onError: (err) =>
          showToast({
            title: "Gagal memperbarui pesanan",
            description: err.message,
            variant: "warning",
          }),
      },
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-olive">Manajemen Pesanan</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Pantau seluruh pesanan, proses pesanan yang sudah dibayar, input nomor
          resi, dan perbarui status pengiriman.
        </p>
      </div>

      {selectedOrder && (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-3xl border border-olive/30 bg-white p-6"
        >
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div>
              <p className="text-xs font-semibold text-leaf uppercase">
                Detail Pesanan
              </p>
              <h2 className="font-mono text-xl font-semibold text-olive">
                {selectedOrder.orderNumber}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="cursor-pointer rounded-full p-1.5 text-ink-muted hover:bg-cream"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3 text-sm">
              <p>
                <span className="text-ink-muted">Pelanggan:</span>{" "}
                <strong>{selectedOrder.customerName}</strong> (
                {selectedOrder.customerPhone})
              </p>
              <p className="text-ink-muted">
                Alamat: {selectedOrder.shippingAddressText}
              </p>
              {selectedOrder.notes && (
                <p className="text-xs text-ink-muted">
                  Catatan: {selectedOrder.notes}
                </p>
              )}

              <ul className="divide-y divide-line/60 rounded-2xl border border-line bg-cream/40 px-4">
                {selectedOrder.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex justify-between py-2.5 text-xs"
                  >
                    <span>
                      {item.productName} ({item.variantLabel}) × {item.quantity}
                    </span>
                    <span className="font-semibold">
                      {formatRupiah(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="font-semibold text-olive">
                Total: {formatRupiah(selectedOrder.totalAmount)}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-ink">Status Pesanan</span>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
                  className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3 text-sm"
                >
                  {ORDER_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-ink">
                  Status Pengiriman
                </span>
                <select
                  value={shipmentStatus}
                  onChange={(e) =>
                    setShipmentStatus(e.target.value as ShipmentStatus)
                  }
                  className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3 text-sm"
                >
                  {SHIPMENT_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-ink">Kurir</span>
                <input
                  type="text"
                  value={courier}
                  onChange={(e) => setCourier(e.target.value)}
                  placeholder="JNE / J&T / SiCepat"
                  className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3 text-sm"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-ink">Layanan</span>
                <input
                  type="text"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  placeholder="REG / YES"
                  className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3 text-sm"
                />
              </label>

              <label className="block space-y-1 text-xs sm:col-span-2">
                <span className="font-semibold text-ink">Nomor Resi</span>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="Masukkan nomor resi pengiriman"
                  className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3 font-mono text-sm"
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedOrder(null)}
            >
              Tutup
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={updateOrder.isPending}
            >
              <Save className="size-3.5" aria-hidden />
              {updateOrder.isPending ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      )}

      <section className="space-y-4 rounded-3xl border border-line bg-white p-6">
        <TableSearchHeader
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Cari nomor pesanan, nama pelanggan, atau resi..."
          rightSlot={
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "all" | OrderStatus);
                setPage(1);
              }}
              aria-label="Filter status pesanan"
              className="h-10 rounded-full border border-line bg-cream px-4 text-xs font-medium text-ink"
            >
              <option value="all">Semua Status</option>
              {ORDER_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          }
        />

        {isLoading ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : pageItems.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink-muted">
            Tidak ada pesanan yang cocok.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line text-xs text-ink-muted uppercase">
                <tr>
                  <th className="py-3 pr-3">No. Pesanan</th>
                  <th className="py-3 pr-3">Pelanggan</th>
                  <th className="py-3 pr-3">Total</th>
                  <th className="py-3 pr-3">Pesanan</th>
                  <th className="py-3 pr-3">Pembayaran</th>
                  <th className="py-3 pr-3">Pengiriman</th>
                  <th className="py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {pageItems.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-3 font-mono text-xs font-semibold text-olive">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-medium text-ink">
                        {order.customerName}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {order.customerPhone}
                      </p>
                    </td>
                    <td className="py-3 pr-3 font-semibold text-ink">
                      {formatRupiah(order.totalAmount)}
                    </td>
                    <td className="py-3 pr-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="py-3 pr-3">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="py-3 pr-3">
                      <ShipmentStatusBadge status={order.shipmentStatus} />
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openOrder(order)}
                      >
                        <Eye className="size-3.5" aria-hidden />
                        Kelola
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
    </div>
  );
}
