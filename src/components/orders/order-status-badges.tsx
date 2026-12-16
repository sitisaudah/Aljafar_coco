import { cn } from "@/lib/utils/cn";
import type {
  OrderStatus,
  PaymentStatus,
  ShipmentStatus,
} from "@/types/database.types";

const ORDER_STATUS_META: Record<OrderStatus, { label: string; style: string }> =
  {
    pending: { label: "Menunggu", style: "bg-amber-100 text-amber-800" },
    awaiting_payment: {
      label: "Menunggu Pembayaran",
      style: "bg-amber-100 text-amber-800",
    },
    paid: { label: "Dibayar", style: "bg-emerald-100 text-emerald-800" },
    processing: { label: "Diproses", style: "bg-blue-100 text-blue-800" },
    shipped: { label: "Dikirim", style: "bg-indigo-100 text-indigo-800" },
    completed: { label: "Selesai", style: "bg-olive/15 text-olive" },
    cancelled: { label: "Dibatalkan", style: "bg-red-100 text-red-700" },
  };

const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; style: string }
> = {
  pending: { label: "Belum Dibayar", style: "bg-amber-100 text-amber-800" },
  awaiting_verification: {
    label: "Menunggu Verifikasi Admin",
    style: "bg-blue-100 text-blue-800",
  },
  paid: { label: "Terverifikasi Lunas", style: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Bukti Ditolak", style: "bg-red-100 text-red-700" },
  refunded: { label: "Dikembalikan", style: "bg-gray-100 text-gray-700" },
  expired: { label: "Kedaluwarsa", style: "bg-gray-100 text-gray-700" },
};

const SHIPMENT_STATUS_META: Record<
  ShipmentStatus,
  { label: string; style: string }
> = {
  pending: { label: "Belum Dikirim", style: "bg-gray-100 text-gray-700" },
  packed: { label: "Dikemas", style: "bg-blue-100 text-blue-800" },
  shipped: { label: "Diserahkan ke Kurir", style: "bg-indigo-100 text-indigo-800" },
  in_transit: { label: "Dalam Perjalanan", style: "bg-indigo-100 text-indigo-800" },
  delivered: { label: "Terkirim", style: "bg-olive/15 text-olive" },
  returned: { label: "Dikembalikan", style: "bg-red-100 text-red-700" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-medium",
        meta.style,
      )}
    >
      {meta.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const meta = PAYMENT_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-medium",
        meta.style,
      )}
    >
      {meta.label}
    </span>
  );
}

export function ShipmentStatusBadge({ status }: { status: ShipmentStatus }) {
  const meta = SHIPMENT_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-medium",
        meta.style,
      )}
    >
      {meta.label}
    </span>
  );
}
