"use client";

import {
  Check,
  MessageCircle,
  Package,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { BRAND_INFO, getWhatsappUrl } from "@/constants/brand";
import { cn } from "@/lib/utils/cn";
import { formatRupiah } from "@/lib/utils/format";
import type { Product } from "@/types/product";

interface ProductDetailClientProps {
  product: Product;
  categoryName: string;
}

export function ProductDetailClient({
  product,
  categoryName,
}: ProductDetailClientProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? "",
  );
  const { showToast } = useToast();

  const activeImage = product.images[activeImageIndex] ?? product.images[0];
  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    product.variants[0];

  const handleAddToCart = () => {
    showToast({
      title: "Fitur keranjang segera hadir",
      description: `${product.name} (${selectedVariant?.label ?? "-"}) akan dapat ditambahkan ke keranjang setelah tahap transaksi diaktifkan.`,
      variant: "info",
    });
  };

  const whatsappMessage = `Halo Aljafar Coco, saya ingin menanyakan harga & ketersediaan ${product.name} ukuran ${selectedVariant?.label ?? product.packaging.netContent}.`;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      {/* Galeri Produk */}
      <div className="space-y-4 lg:col-span-6">
        <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-line bg-white shadow-2xs">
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
            <span className="absolute top-4 left-4 rounded-full bg-ink/85 px-3.5 py-1.5 text-xs font-medium text-cream">
              Placeholder Visual
            </span>
          )}
        </div>

        {product.images.length > 1 && (
          <div className="grid grid-cols-4 gap-3">
            {product.images.map((image, index) => (
              <button
                key={image.src}
                type="button"
                onClick={() => setActiveImageIndex(index)}
                aria-label={`Lihat gambar ${index + 1}: ${image.alt}`}
                className={cn(
                  "relative aspect-square cursor-pointer overflow-hidden rounded-2xl border-2 bg-white transition-all",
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
      <div className="space-y-6 lg:col-span-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-[0.2em] text-leaf uppercase">
            {categoryName}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-olive sm:text-4xl">
            {product.name}
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
            {product.shortDescription}
          </p>
        </div>

        {/* Harga & Stok */}
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-ink-muted uppercase">
                Harga
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-olive">
                {selectedVariant?.price !== null &&
                selectedVariant?.price !== undefined
                  ? formatRupiah(selectedVariant.price)
                  : "Hubungi kami untuk info harga"}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-medium text-ink-muted uppercase">
                Status Stok
              </p>
              <p className="mt-1 text-sm font-medium text-ink">
                {selectedVariant?.stock !== null &&
                selectedVariant?.stock !== undefined
                  ? `Tersedia (${selectedVariant.stock})`
                  : "Konfirmasi ketersediaan via WhatsApp"}
              </p>
            </div>
          </div>
        </div>

        {/* Pilihan Ukuran */}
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
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={cn(
                    "cursor-pointer rounded-full border px-5 py-2.5 text-sm font-medium transition-all",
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

        {/* Tombol Aksi */}
        <div className="flex flex-col gap-3 pt-1 sm:flex-row">
          <Button
            variant="primary"
            size="lg"
            onClick={handleAddToCart}
            className="flex-1"
          >
            <ShoppingBag className="size-4" aria-hidden />
            Tambah ke Keranjang
          </Button>
          <a
            href={getWhatsappUrl(whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "flex-1 bg-white",
            })}
          >
            <MessageCircle className="size-4" aria-hidden />
            Tanya via WhatsApp
          </a>
        </div>

        {/* Ringkasan Komposisi & Kemasan */}
        <div className="grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-line/80 bg-white/80 p-4">
            <p className="text-xs font-semibold tracking-wider text-leaf uppercase">
              Komposisi
            </p>
            <p className="mt-1.5 text-sm font-medium text-ink">
              {product.composition}
            </p>
          </div>
          <div className="rounded-2xl border border-line/80 bg-white/80 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-leaf uppercase">
              <Package className="size-3.5" aria-hidden />
              Informasi Kemasan
            </p>
            <p className="mt-1.5 text-sm font-medium text-ink">
              {product.packaging.type} · Isi bersih {product.packaging.netContent}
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
              {BRAND_INFO.bpomNumber} · Halal Indonesia {BRAND_INFO.halalNumber}
            </p>
          </div>
        )}

        {product.highlights.length > 0 && (
          <ul className="space-y-2 border-t border-line pt-5">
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
  );
}
