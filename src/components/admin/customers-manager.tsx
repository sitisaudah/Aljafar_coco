"use client";

import { Eye, X } from "lucide-react";
import { useMemo, useState } from "react";

import {
  TablePagination,
  TableSearchHeader,
} from "@/components/admin/data-table-controls";
import { OrderStatusBadge } from "@/components/orders/order-status-badges";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminCustomerRow } from "@/features/admin/services/admin-sales-service";
import {
  useAdminCustomerOrdersQuery,
  useAdminCustomersQuery,
} from "@/hooks/queries/use-admin-queries";
import { formatRupiah } from "@/lib/utils/format";

const PAGE_SIZE = 10;

export function CustomersManager() {
  const { data: customers = [], isLoading } = useAdminCustomersQuery();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] =
    useState<AdminCustomerRow | null>(null);

  const { data: customerOrders = [], isLoading: ordersLoading } =
    useAdminCustomerOrdersQuery(selectedCustomer?.id ?? null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        (c.phone ?? "").toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q),
    );
  }, [customers, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-olive">
          Manajemen Pelanggan
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Lihat daftar pelanggan terdaftar, detail profil, serta riwayat
          pembelian masing-masing pelanggan.
        </p>
      </div>

      {selectedCustomer && (
        <section className="space-y-4 rounded-3xl border border-olive/30 bg-white p-6">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div>
              <p className="text-xs font-semibold text-leaf uppercase">
                Detail Pelanggan
              </p>
              <h2 className="text-xl font-semibold text-olive">
                {selectedCustomer.fullName}
              </h2>
              <p className="text-xs text-ink-muted">
                Telepon: {selectedCustomer.phone || "-"} · Total Belanja:{" "}
                {formatRupiah(selectedCustomer.totalSpent)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCustomer(null)}
              className="cursor-pointer rounded-full p-1.5 text-ink-muted hover:bg-cream"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <h3 className="font-sans text-sm font-semibold text-ink">
            Riwayat Pembelian
          </h3>
          {ordersLoading ? (
            <Skeleton className="h-24 rounded-2xl" />
          ) : customerOrders.length === 0 ? (
            <p className="text-sm text-ink-muted">
              Pelanggan ini belum memiliki pesanan.
            </p>
          ) : (
            <ul className="divide-y divide-line/60 text-sm">
              {customerOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <span className="font-mono text-xs font-semibold text-olive">
                    {order.order_number}
                  </span>
                  <OrderStatusBadge status={order.status} />
                  <span className="font-semibold text-ink">
                    {formatRupiah(order.total_amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="space-y-4 rounded-3xl border border-line bg-white p-6">
        <TableSearchHeader
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Cari nama pelanggan atau nomor telepon..."
        />

        {isLoading ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : pageItems.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink-muted">
            Tidak ada data pelanggan.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-line text-xs text-ink-muted uppercase">
                <tr>
                  <th className="py-3 pr-3">Nama</th>
                  <th className="py-3 pr-3">Telepon</th>
                  <th className="py-3 pr-3">Role</th>
                  <th className="py-3 pr-3">Pesanan</th>
                  <th className="py-3 pr-3">Total Belanja</th>
                  <th className="py-3 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {pageItems.map((customer) => (
                  <tr key={customer.id}>
                    <td className="py-3 pr-3 font-semibold text-ink">
                      {customer.fullName}
                    </td>
                    <td className="py-3 pr-3 text-ink-muted">
                      {customer.phone || "-"}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-medium text-olive uppercase">
                        {customer.role}
                      </span>
                    </td>
                    <td className="py-3 pr-3">{customer.orderCount}</td>
                    <td className="py-3 pr-3 font-medium text-olive">
                      {formatRupiah(customer.totalSpent)}
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedCustomer(customer)}
                      >
                        <Eye className="size-3.5" aria-hidden />
                        Riwayat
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
