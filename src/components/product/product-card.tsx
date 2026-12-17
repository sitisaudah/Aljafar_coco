import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ROUTES } from "@/constants/routes";
import { getCategoryName } from "@/features/categories/services/category-service";
import {
  getLowestPrice,
  getProductSizes,
} from "@/features/products/utils/product-filters";
import { cn } from "@/lib/utils/cn";
import { formatRupiah } from "@/lib/utils/format";
import type { Product } from "@/types/product";

export interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const mainImage = product.images[0];
  const lowestPrice = getLowestPrice(product);
  const sizes = getProductSizes(product);

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-3xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-leaf/50 hover:shadow-md",
        className,
      )}
    >
      <Link
        href={ROUTES.productDetail(product.slug)}
        className="relative aspect-square overflow-hidden bg-cream"
      >
        {mainImage && (
          <Image
            src={mainImage.src}
            alt={mainImage.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.isPlaceholder ? (
            <span className="rounded-full bg-ink/80 px-3 py-1 text-[11px] font-medium text-cream backdrop-blur-xs">
              Placeholder Visual
            </span>
          ) : (
            <span className="rounded-full bg-olive/90 px-3 py-1 text-[11px] font-medium text-cream backdrop-blur-xs">
              Produk Utama
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
          <span>{product.categoryName ?? getCategoryName(product.categorySlug)}</span>
          <div className="flex flex-wrap gap-1">
            {sizes.map((size) => (
              <span
                key={size}
                className="rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-medium text-olive"
              >
                {size}
              </span>
            ))}
          </div>
        </div>

        <h3 className="mt-2.5 text-lg font-semibold text-ink transition-colors group-hover:text-olive">
          <Link href={ROUTES.productDetail(product.slug)}>{product.name}</Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-ink-muted">
          {product.shortDescription}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-line/70 pt-4">
          <div>
            <p className="text-[11px] tracking-wide text-ink-muted uppercase">
              Harga
            </p>
            <p className="text-sm font-semibold text-olive">
              {lowestPrice !== null
                ? formatRupiah(lowestPrice)
                : "Hubungi kami"}
            </p>
          </div>

          <Link
            href={ROUTES.productDetail(product.slug)}
            className="inline-flex items-center gap-1 rounded-full border border-olive/30 px-4 py-2 text-xs font-medium text-olive transition-colors group-hover:border-olive group-hover:bg-olive group-hover:text-white"
          >
            Lihat Detail
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
