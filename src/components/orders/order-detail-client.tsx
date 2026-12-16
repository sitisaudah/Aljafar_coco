"use client";

import {
  AlertCircle,
  ArrowLeft,
  CreditCard,
  ExternalLink,
  MapPin,
  Receipt,
  Truck,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";

import {
  OrderStatusBadge,
  PaymentStatusBadge,
  ShipmentStatusBadge,
} from "@/components/orders/order-status-badges";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { BRAND_INFO } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { useSubmitPaymentProofMutation } from "@/hooks/mutations/use-order-mutations";
import { useOrderDetailQuery } from "@/hooks/queries/use-orders-query";
import { formatRupiah } from "@/lib/utils/format";

export function OrderDetailClient({ orderId }: { orderId: string }) {
  const { showToast } = useToast();
  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
  } = useOrderDetailQuery(orderId);
  const submitProof = useSubmitPaymentProofMutation();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [midtransLoading, setMidtransLoading] = useState(false);

  if (isLoading) {
    return (
      <div className="grid gap-8 lg:grid-cols-12">
        <Skeleton className="h-80 rounded-3xl lg:col-span-7" />
        <Skeleton className="h-80 rounded-3xl lg:col-span-5" />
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
          Gagal memuat detail pesanan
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

  if (!order) {
    return (
      <div className="rounded-3xl border border-line bg-white px-6 py-14 text-center">
        <h2 className="text-2xl font-semibold text-ink">
          Pesanan Tidak Ditemukan
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Pesanan tidak tersedia atau Anda tidak memiliki akses ke pesanan ini.
        </p>
        <div className="mt-6">
          <Link
            href={ROUTES.orders}
            className={buttonVariants({ variant: "outline" })}
          >
            <ArrowLeft className="size-4" aria-hidden />
            Kembali ke Daftar Pesanan
          </Link>
        </div>
      </div>
    );
  }

  const canUploadProof =
    order.payment &&
    order.payment.method === "bank_transfer" &&
    (order.payment.status === "pending" || order.payment.status === "rejected");

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSelectedFile(event.target.files?.[0] ?? null);
  };

  const handleUploadProof = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile) return;

    submitProof.mutate(
      { orderId: order.id, file: selectedFile },
      {
        onSuccess: () => {
          setSelectedFile(null);
          showToast({
            title: "Bukti transfer berhasil diunggah",
            description:
              "Status pembayaran kini Menunggu Verifikasi Admin. Pembayaran diverifikasi oleh tim kami.",
            variant: "success",
          });
        },
        onError: (err) => {
          showToast({
            title: "Gagal mengunggah bukti transfer",
            description: err.message,
            variant: "warning",
          });
        },
      },
    );
  };

  const handlePayMidtrans = async () => {
    setMidtransLoading(true);
    try {
      const response = await fetch("/api/payments/midtrans/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const payload = (await response.json()) as {
        redirectUrl?: string;
        error?: string;
      };
      if (!response.ok || !payload.redirectUrl) {
        throw new Error(
          payload.error ?? "Gagal memulai pembayaran Midtrans.",
        );
      }
      window.open(payload.redirectUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      showToast({
        title: "Pembayaran Midtrans belum aktif",
        description:
          err instanceof Error
            ? err.message
            : "Silakan gunakan Transfer Bank Manual.",
        variant: "warning",
      });
    } finally {
      setMidtransLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-white p-6">
        <div>
          <p className="text-xs text-ink-muted">Nomor Pesanan</p>
          <p className="font-mono text-lg font-semibold text-olive">
            {order.orderNumber}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          {order.payment && <PaymentStatusBadge status={order.payment.status} />}
          {order.shipment && (
            <ShipmentStatusBadge status={order.shipment.status} />
          )}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Item Pesanan */}
          <section className="rounded-3xl border border-line bg-white p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-olive">
              <Receipt className="size-4" aria-hidden />
              Daftar Produk
            </h2>

            <ul className="mt-4 divide-y divide-line/70 text-sm">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-4 py-3.5"
                >
                  <div>
                    <p className="font-semibold text-ink">{item.productName}</p>
                    <p className="text-xs text-ink-muted">
                      Ukuran {item.variantLabel} · {item.quantity} ×{" "}
                      {formatRupiah(item.unitPrice)}
                    </p>
                  </div>
                  <p className="font-semibold text-ink">
                    {formatRupiah(item.lineTotal)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-line/70 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Subtotal</dt>
                <dd>{formatRupiah(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Ongkos Kirim</dt>
                <dd>{formatRupiah(order.shippingCost)}</dd>
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold text-olive">
                <dt>Total Transaksi</dt>
                <dd>{formatRupiah(order.totalAmount)}</dd>
              </div>
            </dl>
          </section>

          {/* Alamat & Pengiriman */}
          <section className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-3xl border border-line bg-white p-6 space-y-2 text-sm">
              <h2 className="flex items-center gap-2 text-base font-semibold text-olive">
                <MapPin className="size-4" aria-hidden />
                Alamat Pengiriman
              </h2>
              <p className="font-medium text-ink">
                {order.shippingAddress.full_name}
              </p>
              <p className="text-ink-muted">{order.shippingAddress.phone}</p>
              <p className="leading-relaxed text-ink-muted">
                {order.shippingAddress.address_line},{" "}
                {order.shippingAddress.district}, {order.shippingAddress.city},{" "}
                {order.shippingAddress.province}{" "}
                {order.shippingAddress.postal_code}
              </p>
              {order.notes && (
                <p className="pt-2 text-xs text-ink-muted">
                  Catatan: {order.notes}
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-line bg-white p-6 space-y-2.5 text-sm">
              <h2 className="flex items-center gap-2 text-base font-semibold text-olive">
                <Truck className="size-4" aria-hidden />
                Informasi Pengiriman
              </h2>
              {order.shipment ? (
                <>
                  <ShipmentStatusBadge status={order.shipment.status} />
                  <p className="text-ink-muted">
                    Kurir:{" "}
                    <span className="font-medium text-ink">
                      {order.shipment.courier || "Belum ditentukan"}
                      {order.shipment.service
                        ? ` (${order.shipment.service})`
                        : ""}
                    </span>
                  </p>
                  <p className="text-ink-muted">
                    Nomor Resi:{" "}
                    <span className="font-mono font-medium text-ink">
                      {order.shipment.trackingNumber || "Menunggu pengiriman"}
                    </span>
                  </p>
                </>
              ) : (
                <p className="text-ink-muted">Data pengiriman belum tersedia.</p>
              )}
            </div>
          </section>
        </div>

        {/* Pembayaran */}
        <aside className="lg:col-span-5">
          <section className="rounded-3xl border border-line bg-white p-6 sm:p-7 space-y-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-olive">
              <CreditCard className="size-4" aria-hidden />
              Informasi Pembayaran
            </h2>

            {order.payment ? (
              <>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-ink-muted">Metode</span>
                    <span className="font-medium text-ink">
                      {order.payment.method === "midtrans"
                        ? "Midtrans Online"
                        : "Transfer Bank Manual"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ink-muted">Nominal</span>
                    <span className="font-semibold text-olive">
                      {formatRupiah(order.payment.amount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ink-muted">Status</span>
                    <PaymentStatusBadge status={order.payment.status} />
                  </div>
                </div>

                {order.payment.method === "bank_transfer" && (
                  <div className="rounded-2xl bg-cream/70 p-4 text-xs leading-relaxed text-ink">
                    <p className="font-semibold text-olive">
                      Instruksi Transfer Bank Manual
                    </p>
                    <p className="mt-1 text-ink-muted">
                      Transfer sesuai total transaksi ke rekening resmi{" "}
                      {BRAND_INFO.producer} (konfirmasi nomor rekening melalui
                      WhatsApp {BRAND_INFO.contact.whatsappDisplay}), lalu
                      unggah bukti transfer di bawah ini. Status pembayaran akan
                      diverifikasi oleh admin.
                    </p>
                  </div>
                )}

                {canUploadProof && (
                  <form onSubmit={handleUploadProof} className="space-y-3">
                    <label className="block space-y-1.5 text-xs">
                      <span className="font-semibold text-ink">
                        Unggah Bukti Transfer (JPG/PNG/WebP/PDF, maks. 5 MB)
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        onChange={handleFileChange}
                        required
                        className="block w-full rounded-xl border border-line bg-cream/40 p-2.5 text-xs text-ink file:mr-3 file:rounded-full file:border-0 file:bg-olive file:px-3.5 file:py-1.5 file:text-xs file:font-medium file:text-white"
                      />
                    </label>
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={!selectedFile || submitProof.isPending}
                      className="w-full"
                    >
                      <Upload className="size-4" aria-hidden />
                      {submitProof.isPending
                        ? "Mengunggah..."
                        : "Kirim Bukti Transfer"}
                    </Button>
                  </form>
                )}

                {order.payment.proofSignedUrl && (
                  <div className="rounded-2xl border border-line p-4 text-xs">
                    <p className="font-medium text-ink">
                      Bukti transfer tersimpan
                    </p>
                    <a
                      href={order.payment.proofSignedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 font-medium text-olive hover:underline"
                    >
                      Lihat bukti transfer
                      <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  </div>
                )}

                {order.payment.method === "midtrans" &&
                  order.payment.status === "pending" && (
                    <Button
                      variant="primary"
                      onClick={handlePayMidtrans}
                      disabled={midtransLoading}
                      className="w-full"
                    >
                      <CreditCard className="size-4" aria-hidden />
                      {midtransLoading
                        ? "Menghubungkan Midtrans..."
                        : "Bayar Sekarang (Midtrans)"}
                    </Button>
                  )}
              </>
            ) : (
              <p className="text-sm text-ink-muted">
                Data pembayaran belum tersedia.
              </p>
            )}
          </section>
        </aside>
      </div>

      <div>
        <Link
          href={ROUTES.orders}
          className={buttonVariants({ variant: "outline" })}
        >
          <ArrowLeft className="size-4" aria-hidden />
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    </div>
  );
}
