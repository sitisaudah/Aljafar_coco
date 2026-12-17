"use client";

import {
  AlertCircle,
  Check,
  Loader2,
  MessageCircle,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ProductReviewsSection } from "@/components/product/product-reviews-section";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { BRAND_INFO, getWhatsappUrl, NUTRITION_FACTS } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { getCategoryName } from "@/features/categories/services/category-service";
import { useAddToCartMutation } from "@/hooks/mutations/use-cart-mutations";
import { useAuthQuery } from "@/hooks/queries/use-auth-query";
import { useProductDetailQuery } from "@/hooks/queries/use-products-query";
import { cn } from "@/lib/utils/cn";
import { formatRupiah } from "@/lib/utils/format";
import type { Product } from "@/types/product";

interface ProductDetailClientProps {
  slug: string;
  initialProduct?: Product | null;
}

export function ProductDetailClient({
  slug,
  initialProduct = null,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const { data: auth } = useAuthQuery();
  const {
    data: liveProduct,
    isLoading,
    isError,
    error,
    refetch,
  } = useProductDetailQuery(slug);
  const addToCartMutation = useAddToCartMutation();

  const product = liveProduct ?? initialProduct;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  if (isLoading && !product) {
    return (
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <Skeleton className="aspect-square rounded-[2rem] lg:col-span-6" />
        <div className="space-y-4 lg:col-span-6">
          <Skeleton className="h-8 w-2/3 rounded-xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </div>
    );
  }

  if (isError && !product) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center rounded-3xl border border-red-200 bg-red-50/70 px-6 py-12 text-center"
      >
        <AlertCircle className="size-7 text-red-600" aria-hidden />
        <h2 className="mt-3 text-lg font-semibold text-red-900">
          Gagal memuat detail produk
        </h2>
        <p className="mt-1 text-sm text-red-700">
          {error instanceof Error
            ? "Terjadi kendala saat mengambil data produk. Silakan coba lagi."
            : "Terjadi kesalahan."}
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

  if (!product) {
    return (
      <div className="rounded-3xl border border-line bg-white px-6 py-14 text-center">
        <h1 className="text-2xl font-semibold text-olive">
          Produk Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Produk mungkin sudah tidak aktif atau tautan tidak valid.
        </p>
        <div className="mt-6">
          <Link
            href={ROUTES.products}
            className={buttonVariants({ variant: "primary" })}
          >
            Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  const activeImage = product.images[activeImageIndex] ?? product.images[0];
  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    product.variants[0];

  const availableStock = selectedVariant?.stock ?? null;
  const maxOrderQty = availableStock !== null ? Math.max(0, availableStock) : 0;
  const isOutOfStock = availableStock !== null && availableStock <= 0;
  const isProductAvailable =
    !product.isPlaceholder &&
    Boolean(selectedVariant) &&
    selectedVariant?.price !== null &&
    availableStock !== null &&
    availableStock > 0;

  const handleVariantChange = (variantId: string) => {
    setSelectedVariantId(variantId);
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (!selectedVariant || !isProductAvailable) {
      showToast({
        title: "Produk tidak tersedia",
        description: "Maaf, produk sedang tidak tersedia.",
        variant: "warning",
      });
      return;
    }

    if (!auth?.user) {
      showToast({
        title: "Silakan masuk terlebih dahulu",
        description:
          "Masuk ke akun Anda untuk menambahkan produk ke keranjang belanja.",
        variant: "info",
      });
      router.push(`${ROUTES.login}?next=${ROUTES.productDetail(product.slug)}`);
      return;
    }

    if (availableStock === null || quantity > availableStock) {
      showToast({
        title: "Stok tidak mencukupi",
        description: "Jumlah pembelian melebihi stok yang tersedia.",
        variant: "warning",
      });
      return;
    }

    addToCartMutation.mutate(
      { productVariantId: selectedVariant.id, quantity },
      {
        onSuccess: () => {
          showToast({
            title: "Produk berhasil ditambahkan ke keranjang.",
            description: `${product.name} (${selectedVariant.label}) × ${quantity}`,
            variant: "success",
          });
        },
        onError: (err) => {
          const msg = err.message.toLowerCase();
          const friendly = msg.includes("stok")
            ? err.message
            : msg.includes("masuk")
              ? err.message
              : msg.includes("tidak tersedia") || msg.includes("tidak aktif")
                ? "Maaf, produk sedang tidak tersedia."
                : "Gagal menambahkan produk ke keranjang. Silakan coba lagi.";

          showToast({
            title: "Gagal menambahkan ke keranjang",
            description: friendly,
            variant: "warning",
          });
        },
      },
    );
  };

  const sizeLabel = selectedVariant?.label ?? product.packaging.netContent;
  const priceText =
    selectedVariant?.price !== null && selectedVariant?.price !== undefined
      ? ` dengan harga ${formatRupiah(selectedVariant.price)}`
      : "";
  const whatsappMessage = `Halo Admin Aljafar Coco, saya ingin bertanya mengenai produk ${product.name} ukuran ${sizeLabel}${priceText} sebanyak ${quantity} pcs. Apakah produknya masih tersedia?`;

  return (
    <div className="space-y-12 sm:space-y-16">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-14">
        {/* Galeri Produk */}
        <div className="min-w-0 space-y-3.5 lg:col-span-6">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-white shadow-2xs sm:rounded-[2rem]">
            {activeImage && (
              <Image
                src={activeImage.src}
                alt={activeImage.alt}
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            )}
            {product.isPlaceholder && (
              <span className="absolute top-3 left-3 rounded-full bg-ink/85 px-3.5 py-1.5 text-xs font-medium text-cream sm:top-4 sm:left-4">
                Placeholder Visual
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
              {product.images.map((image, index) => (
                <button
                  key={`${image.src}-${index}`}
                  type="button"
                  onClick={() => setActiveImageIndex(index)}
                  aria-label={`Lihat gambar ${index + 1}: ${image.alt}`}
                  className={cn(
                    "relative aspect-square cursor-pointer overflow-hidden rounded-xl border-2 bg-white transition-all sm:rounded-2xl",
                    activeImageIndex === index
                      ? "border-olive ring-2 ring-olive/20"
                      : "border-line hover:border-leaf",
                  )}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Detail & Aksi */}
        <div className="min-w-0 space-y-6 lg:col-span-6">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold tracking-[0.2em] text-leaf uppercase">
              {product.categoryName ?? getCategoryName(product.categorySlug)}
            </p>
            <h1 className="text-2xl leading-tight font-semibold tracking-tight text-olive sm:text-4xl">
              {product.name}
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              {product.shortDescription}
            </p>
          </div>

          {/* Harga & Stok */}
          <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-wide text-ink-muted uppercase">
                  Harga
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-olive sm:text-3xl">
                  {selectedVariant?.price !== null &&
                  selectedVariant?.price !== undefined
                    ? formatRupiah(selectedVariant.price)
                    : "Hubungi kami untuk info harga"}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs font-medium tracking-wide text-ink-muted uppercase">
                  Status Stok
                </p>
                <p
                  className={cn(
                    "mt-1 text-sm font-semibold",
                    isOutOfStock ? "text-red-600" : "text-ink",
                  )}
                >
                  {availableStock !== null
                    ? availableStock > 0
                      ? `Tersedia (${availableStock} unit)`
                      : "Stok habis"
                    : "Konfirmasi via WhatsApp"}
                </p>
              </div>
            </div>
          </div>

          {/* Pilihan Ukuran */}
          {product.variants.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                Pilihan Ukuran Kemasan
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const isSelected = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleVariantChange(variant.id)}
                      className={cn(
                        "min-h-11 cursor-pointer rounded-full border px-5 py-2.5 text-sm font-medium transition-all active:scale-[0.98]",
                        isSelected
                          ? "border-olive bg-olive text-white shadow-2xs"
                          : "border-line bg-white text-ink hover:border-olive/50",
                      )}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Jumlah Pembelian (divalidasi terhadap stok) */}
          {isProductAvailable && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                Jumlah Pembelian
              </p>
              <div className="inline-flex items-center rounded-full border border-line bg-white p-1.5">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  aria-label="Kurangi jumlah"
                  className="flex size-10 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-cream active:bg-beige/60 disabled:opacity-40"
                >
                  <Minus className="size-4" aria-hidden />
                </button>
                <span className="min-w-12 text-center text-base font-semibold text-ink">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= maxOrderQty}
                  onClick={() => {
                    if (quantity >= maxOrderQty) {
                      showToast({
                        title: "Batas stok tercapai",
                        description:
                          "Jumlah pembelian melebihi stok yang tersedia.",
                        variant: "warning",
                      });
                      return;
                    }
                    setQuantity((prev) => Math.min(maxOrderQty, prev + 1));
                  }}
                  aria-label="Tambah jumlah"
                  className="flex size-10 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-cream active:bg-beige/60 disabled:opacity-40"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          )}

          {/* Tombol Aksi (Mobile-first: penuh 100%, tinggi nyaman disentuh) */}
          <div className="flex flex-col gap-3.5 pt-2 sm:flex-row">
            <Button
              variant="primary"
              size="lg"
              disabled={!isProductAvailable || addToCartMutation.isPending}
              onClick={handleAddToCart}
              className="min-h-[52px] w-full px-6 py-3.5 text-base font-semibold active:scale-[0.99] sm:flex-1 sm:text-sm"
            >
              {addToCartMutation.isPending ? (
                <Loader2 className="size-5 animate-spin sm:size-4" aria-hidden />
              ) : (
                <ShoppingBag className="size-5 sm:size-4" aria-hidden />
              )}
              <span>
                {addToCartMutation.isPending
                  ? "Menambahkan..."
                  : isOutOfStock
                    ? "Stok habis"
                    : "Tambah ke Keranjang"}
              </span>
            </Button>

            <a
              href={getWhatsappUrl(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className:
                  "min-h-[52px] w-full border-olive/45 bg-white px-6 py-3.5 text-base font-semibold text-olive hover:border-olive hover:bg-olive/5 active:scale-[0.99] sm:flex-1 sm:text-sm",
              })}
            >
              <MessageCircle className="size-5 sm:size-4" aria-hidden />
              <span>Tanya via WhatsApp</span>
            </a>
          </div>

          {/* Ringkasan Komposisi & Kemasan */}
          <div className="grid gap-3.5 border-t border-line pt-6 sm:grid-cols-2 sm:gap-4">
            <div className="rounded-2xl border border-line/80 bg-white/85 p-4">
              <p className="text-xs font-semibold tracking-wider text-leaf uppercase">
                Komposisi
              </p>
              <p className="mt-1.5 text-sm font-medium text-ink">
                {product.composition}
              </p>
            </div>
            <div className="rounded-2xl border border-line/80 bg-white/85 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-leaf uppercase">
                <Package className="size-3.5" aria-hidden />
                Informasi Kemasan
              </p>
              <p className="mt-1.5 text-sm font-medium text-ink">
                {product.packaging.type} · Isi bersih {sizeLabel}
              </p>
            </div>
          </div>

          {!product.isPlaceholder && (
            <div className="rounded-2xl border border-olive/15 bg-olive/5 p-4 text-xs leading-relaxed text-ink">
              <p className="flex items-center gap-2 font-semibold text-olive">
                <ShieldCheck className="size-4 shrink-0" aria-hidden />
                Informasi Legalitas pada Kemasan
              </p>
              <p className="mt-1.5 text-ink-muted">
                {BRAND_INFO.bpomNumber} · Halal Indonesia{" "}
                {BRAND_INFO.halalNumber}
              </p>
            </div>
          )}

          {product.highlights.length > 0 && (
            <ul className="space-y-2.5 border-t border-line pt-5">
              {product.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-center gap-2.5 text-sm text-ink"
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-olive/10 text-olive">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Deskripsi & Nilai Gizi */}
      <section className="grid gap-8 border-t border-line pt-10 sm:pt-12 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <h2 className="text-2xl font-semibold text-olive">
            Deskripsi Produk
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            {product.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        {!product.isPlaceholder && (
          <div className="min-w-0 lg:col-span-5">
            <div className="rounded-3xl border border-line bg-white p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-olive">
                Informasi Nilai Gizi
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                Sesuai label kemasan · {NUTRITION_FACTS.servingsPerPack} ·
                Energi total {NUTRITION_FACTS.energy}
              </p>

              <dl className="mt-4 divide-y divide-line/70 text-sm">
                {NUTRITION_FACTS.rows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <dt className="text-ink-muted">{row.label}</dt>
                    <dd className="font-medium text-ink">
                      {row.amount}
                      {row.dailyValue ? (
                        <span className="ml-2 text-xs text-ink-muted">
                          ({row.dailyValue} AKG)
                        </span>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
                * {NUTRITION_FACTS.note}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Ulasan Pembeli Terverifikasi */}
      {liveProduct && <ProductReviewsSection productId={liveProduct.id} />}
    </div>
  );
}
