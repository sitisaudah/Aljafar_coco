"use client";

import {
  AlertCircle,
  ArrowRight,
  LogIn,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import {
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from "@/hooks/mutations/use-cart-mutations";
import { useAuthQuery } from "@/hooks/queries/use-auth-query";
import { useCartQuery } from "@/hooks/queries/use-cart-query";
import { formatRupiah } from "@/lib/utils/format";

export function CartClient() {
  const { showToast } = useToast();
  const { data: auth, isLoading: authLoading } = useAuthQuery();
  const {
    data: cart,
    isLoading: cartLoading,
    isError,
    error,
    refetch,
  } = useCartQuery();
  const updateItem = useUpdateCartItemMutation();
  const removeItem = useRemoveCartItemMutation();

  if (authLoading || cartLoading) {
    return (
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>
        <Skeleton className="h-64 rounded-3xl lg:col-span-4" />
      </div>
    );
  }

  if (!auth?.user) {
    return (
      <div className="rounded-3xl border border-line bg-white px-6 py-16 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-cream text-olive">
          <ShoppingBag className="size-7" aria-hidden />
        </span>
        <h2 className="mt-5 text-2xl font-semibold text-ink">
          Masuk untuk Melihat Keranjang Anda
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          Keranjang belanja disimpan otomatis pada akun pelanggan Aljafar Coco
          Anda agar tetap aman di semua perangkat.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href={`${ROUTES.login}?next=${ROUTES.cart}`}
            className={buttonVariants({ variant: "primary", size: "lg" })}
          >
            <LogIn className="size-4" aria-hidden />
            Masuk ke Akun
          </Link>
          <Link
            href={ROUTES.products}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Jelajahi Produk
          </Link>
        </div>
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
          Gagal memuat keranjang belanja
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

  const items = cart?.items ?? [];
  const hasUnavailableItem = items.some((item) => !item.isAvailable);

  if (items.length === 0) {
    return (
      <section className="flex flex-col items-center justify-center rounded-3xl border border-line bg-white px-6 py-16 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-cream text-olive">
          <ShoppingBag className="size-7" aria-hidden />
        </span>
        <h2 className="mt-5 text-2xl font-semibold text-ink">
          Keranjang Anda Masih Kosong
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          Pilih produk Virgin Coconut Oil Aljafar Coco favorit Anda di katalog
          untuk mulai berbelanja.
        </p>
        <div className="mt-7">
          <Link
            href={ROUTES.products}
            className={buttonVariants({ variant: "primary", size: "lg" })}
          >
            Jelajahi Produk
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    );
  }

  const handleQuantityChange = (
    cartItemId: string,
    productVariantId: string,
    nextQuantity: number,
  ) => {
    updateItem.mutate(
      { cartItemId, productVariantId, quantity: nextQuantity },
      {
        onError: (err) => {
          showToast({
            title: "Gagal memperbarui jumlah",
            description: err.message,
            variant: "warning",
          });
        },
      },
    );
  };

  const handleRemove = (cartItemId: string, productName: string) => {
    removeItem.mutate(cartItemId, {
      onSuccess: () => {
        showToast({
          title: "Produk dihapus",
          description: `${productName} dihapus dari keranjang.`,
          variant: "info",
        });
      },
      onError: (err) => {
        showToast({
          title: "Gagal menghapus item",
          description: err.message,
          variant: "warning",
        });
      },
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <section className="space-y-4 lg:col-span-8">
        {items.map((item) => {
          const isBusy = updateItem.isPending || removeItem.isPending;
          return (
            <article
              key={item.id}
              className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-5 sm:flex-row sm:items-center"
            >
              <Link
                href={ROUTES.productDetail(item.productSlug)}
                className="relative aspect-square size-24 shrink-0 overflow-hidden rounded-2xl border border-line bg-cream"
              >
                <Image
                  src={item.imageUrl}
                  alt={item.productName}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1 space-y-1">
                <Link
                  href={ROUTES.productDetail(item.productSlug)}
                  className="text-base font-semibold text-ink hover:text-olive"
                >
                  {item.productName}
                </Link>
                <p className="text-xs text-ink-muted">
                  Ukuran: {item.variantLabel} · Stok tersedia: {item.stock}
                </p>
                <p className="text-sm font-semibold text-olive">
                  {formatRupiah(item.unitPrice)}
                </p>
                {!item.isAvailable && (
                  <p className="text-xs font-medium text-red-600">
                    Jumlah melebihi stok tersedia atau produk tidak aktif.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="inline-flex items-center rounded-full border border-line bg-cream/60 p-1">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      handleQuantityChange(
                        item.id,
                        item.productVariantId,
                        item.quantity - 1,
                      )
                    }
                    aria-label="Kurangi jumlah"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-white disabled:opacity-50"
                  >
                    <Minus className="size-3.5" aria-hidden />
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold text-ink">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={isBusy || item.quantity >= item.stock}
                    onClick={() =>
                      handleQuantityChange(
                        item.id,
                        item.productVariantId,
                        item.quantity + 1,
                      )
                    }
                    aria-label="Tambah jumlah"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-white disabled:opacity-50"
                  >
                    <Plus className="size-3.5" aria-hidden />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <p className="text-sm font-semibold text-ink">
                    {formatRupiah(item.lineTotal)}
                  </p>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleRemove(item.id, item.productName)}
                    aria-label={`Hapus ${item.productName}`}
                    className="cursor-pointer rounded-full p-2 text-ink-muted transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <aside className="lg:col-span-4">
        <div className="sticky top-28 rounded-3xl border border-line bg-white p-6">
          <h2 className="text-lg font-semibold text-olive">
            Ringkasan Belanja
          </h2>

          <dl className="mt-5 space-y-3 border-y border-line/70 py-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-ink-muted">Total Item</dt>
              <dd className="font-medium text-ink">
                {cart?.totalQuantity ?? 0} produk
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-ink-muted">Subtotal</dt>
              <dd className="font-semibold text-ink">
                {formatRupiah(cart?.subtotal ?? 0)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-ink-muted">Ongkos Kirim</dt>
              <dd className="text-xs text-ink-muted">Dihitung saat checkout</dd>
            </div>
            <div className="flex items-center justify-between border-t border-line/60 pt-3 text-base font-semibold text-olive">
              <dt>Estimasi Total</dt>
              <dd>{formatRupiah(cart?.subtotal ?? 0)}</dd>
            </div>
          </dl>

          {hasUnavailableItem && (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">
              Sesuaikan jumlah item yang melebihi stok sebelum melanjutkan ke
              checkout.
            </p>
          )}

          <div className="mt-5 space-y-2.5">
            {hasUnavailableItem ? (
              <Button variant="primary" size="lg" disabled className="w-full">
                Lanjut ke Checkout
              </Button>
            ) : (
              <Link
                href={ROUTES.checkout}
                className={buttonVariants({
                  variant: "primary",
                  size: "lg",
                  className: "w-full",
                })}
              >
                Lanjut ke Checkout
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            )}
            <p className="text-center text-[11px] text-ink-muted">
              Harga final divalidasi ulang langsung dari database saat checkout.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
