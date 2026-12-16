"use client";

import {
  ArrowLeft,
  Building2,
  CreditCard,
  LogIn,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { useCreateOrderMutation } from "@/hooks/mutations/use-order-mutations";
import { useAuthQuery } from "@/hooks/queries/use-auth-query";
import { useCartQuery } from "@/hooks/queries/use-cart-query";
import { cn } from "@/lib/utils/cn";
import { formatRupiah } from "@/lib/utils/format";
import { checkoutSchema } from "@/lib/validations/checkout";

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `ajc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CheckoutClient() {
  const router = useRouter();
  const { showToast } = useToast();
  const { data: auth, isLoading: authLoading } = useAuthQuery();
  const { data: cart, isLoading: cartLoading } = useCartQuery();
  const createOrder = useCreateOrderMutation();

  // Satu idempotency key per percobaan checkout (dibuat saat submit)
  const idempotencyKeyRef = useRef<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"bank_transfer" | "midtrans">(
    "bank_transfer",
  );
  const [formError, setFormError] = useState<string | null>(null);

  if (authLoading || cartLoading) {
    return (
      <div className="grid gap-8 lg:grid-cols-12">
        <Skeleton className="h-96 rounded-3xl lg:col-span-7" />
        <Skeleton className="h-80 rounded-3xl lg:col-span-5" />
      </div>
    );
  }

  if (!auth?.user) {
    return (
      <div className="rounded-3xl border border-line bg-white px-6 py-16 text-center">
        <h2 className="text-2xl font-semibold text-ink">
          Silakan Masuk untuk Melanjutkan Checkout
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          Anda perlu masuk ke akun pelanggan Aljafar Coco agar pesanan dan
          status pengiriman tersimpan pada akun Anda.
        </p>
        <div className="mt-6">
          <Link
            href={`${ROUTES.login}?next=${ROUTES.checkout}`}
            className={buttonVariants({ variant: "primary", size: "lg" })}
          >
            <LogIn className="size-4" aria-hidden />
            Masuk
          </Link>
        </div>
      </div>
    );
  }

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const shippingCost = 0; // Ongkos kirim dikonfirmasi / integrasi kurir berikutnya
  const totalAmount = subtotal + shippingCost;

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-line bg-white px-6 py-16 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-cream text-olive">
          <ShoppingBag className="size-6" aria-hidden />
        </span>
        <h2 className="mt-4 text-2xl font-semibold text-ink">
          Keranjang Anda Kosong
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          Tambahkan produk ke keranjang terlebih dahulu sebelum melakukan
          checkout.
        </p>
        <div className="mt-6">
          <Link
            href={ROUTES.products}
            className={buttonVariants({ variant: "primary" })}
          >
            Lihat Katalog Produk
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = checkoutSchema.safeParse({
      fullName: fullName || auth.profile?.full_name || "",
      phone: phone || auth.profile?.phone || "",
      addressLine,
      province,
      city,
      district,
      postalCode,
      notes,
      paymentMethod,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Periksa kembali data pengiriman.");
      return;
    }

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = generateIdempotencyKey();
    }

    createOrder.mutate(
      {
        input: parsed.data,
        idempotencyKey: idempotencyKeyRef.current,
        shippingCost,
      },
      {
        onSuccess: (result) => {
          idempotencyKeyRef.current = null;
          showToast({
            title: "Pesanan berhasil dibuat",
            description: `Nomor pesanan ${result.orderNumber}. Silakan lanjutkan pembayaran.`,
            variant: "success",
          });
          router.push(ROUTES.orderDetail(result.orderId));
        },
        onError: (err) => {
          setFormError(err.message);
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <section className="rounded-3xl border border-line bg-white p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-semibold text-olive">
            1. Informasi Pengiriman
          </h2>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ink">Nama Lengkap</span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder={auth.profile?.full_name || "Nama penerima"}
                className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ink">Nomor Telepon / WA</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder={auth.profile?.phone || "081234567890"}
                className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-sm sm:col-span-2">
              <span className="font-medium text-ink">Alamat Lengkap</span>
              <textarea
                rows={3}
                required
                value={addressLine}
                onChange={(event) => setAddressLine(event.target.value)}
                placeholder="Nama jalan, nomor rumah, RT/RW, patokan..."
                className="w-full rounded-xl border border-line bg-cream/50 px-4 py-3 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ink">Provinsi</span>
              <input
                type="text"
                required
                value={province}
                onChange={(event) => setProvince(event.target.value)}
                placeholder="Contoh: Sulawesi Tenggara"
                className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ink">Kota / Kabupaten</span>
              <input
                type="text"
                required
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="Contoh: Buton Tengah"
                className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ink">Kecamatan</span>
              <input
                type="text"
                required
                value={district}
                onChange={(event) => setDistrict(event.target.value)}
                placeholder="Nama kecamatan"
                className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ink">Kode Pos</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                required
                value={postalCode}
                onChange={(event) => setPostalCode(event.target.value)}
                placeholder="5 digit angka"
                className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-sm sm:col-span-2">
              <span className="font-medium text-ink">
                Catatan Pesanan{" "}
                <span className="font-normal text-ink-muted">(opsional)</span>
              </span>
              <input
                type="text"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Contoh: Packing ekstra bubble wrap"
                className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>
          </div>
        </section>

        <section className="rounded-3xl border border-line bg-white p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-semibold text-olive">
            2. Metode Pembayaran
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("bank_transfer")}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition-all",
                paymentMethod === "bank_transfer"
                  ? "border-olive bg-olive/5 ring-1 ring-olive"
                  : "border-line bg-white hover:border-olive/40",
              )}
            >
              <Building2 className="mt-0.5 size-5 shrink-0 text-olive" aria-hidden />
              <div>
                <p className="text-sm font-semibold text-ink">
                  Transfer Bank Manual
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Transfer ke rekening resmi &amp; unggah bukti transfer.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod("midtrans")}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition-all",
                paymentMethod === "midtrans"
                  ? "border-olive bg-olive/5 ring-1 ring-olive"
                  : "border-line bg-white hover:border-olive/40",
              )}
            >
              <CreditCard className="mt-0.5 size-5 shrink-0 text-olive" aria-hidden />
              <div>
                <p className="text-sm font-semibold text-ink">
                  Pembayaran Online (Midtrans)
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Virtual Account, QRIS, &amp; e-Wallet (memerlukan konfigurasi
                  server Midtrans).
                </p>
              </div>
            </button>
          </div>
        </section>
      </div>

      <aside className="lg:col-span-5">
        <div className="sticky top-28 space-y-5 rounded-3xl border border-line bg-white p-6 sm:p-7">
          <h2 className="text-lg font-semibold text-olive">
            Ringkasan Pesanan
          </h2>

          <ul className="divide-y divide-line/60 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                <div>
                  <p className="font-medium text-ink">{item.productName}</p>
                  <p className="text-xs text-ink-muted">
                    {item.variantLabel} × {item.quantity}
                  </p>
                </div>
                <p className="font-medium text-ink">
                  {formatRupiah(item.lineTotal)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="space-y-2.5 border-y border-line/70 py-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Subtotal</dt>
              <dd className="font-medium text-ink">{formatRupiah(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Ongkos Kirim</dt>
              <dd className="font-medium text-ink">
                {shippingCost > 0 ? formatRupiah(shippingCost) : "Rp 0 (Konfirmasi)"}
              </dd>
            </div>
            <div className="flex justify-between pt-2 text-base font-semibold text-olive">
              <dt>Total Pembayaran</dt>
              <dd>{formatRupiah(totalAmount)}</dd>
            </div>
          </dl>

          <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-olive"
              aria-hidden
            />
            <span>
              Stok dan harga divalidasi ulang secara atomik di server Supabase
              saat pesanan dibuat.
            </span>
          </p>

          <div className="space-y-2.5">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={createOrder.isPending}
              className="w-full"
            >
              {createOrder.isPending ? "Memproses Pesanan..." : "Buat Pesanan"}
            </Button>

            <Link
              href={ROUTES.cart}
              className={buttonVariants({
                variant: "outline",
                className: "w-full",
              })}
            >
              <ArrowLeft className="size-4" aria-hidden />
              Kembali ke Keranjang
            </Link>
          </div>
        </div>
      </aside>
    </form>
  );
}
