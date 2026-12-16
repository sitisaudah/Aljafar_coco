import { PackageOpen } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { cn } from "@/lib/utils/cn";
import type { Product } from "@/types/product";

export interface ProductGridProps {
  products: Product[];
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

export function ProductGrid({
  products,
  emptyTitle = "Produk tidak ditemukan",
  emptyDescription = "Coba ubah kata kunci pencarian atau reset filter untuk melihat seluruh produk.",
  className,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-white/70 px-6 py-16 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-cream text-olive">
          <PackageOpen className="size-6" aria-hidden />
        </span>
        <h3 className="mt-4 text-lg font-semibold text-ink">{emptyTitle}</h3>
        <p className="mt-1.5 max-w-md text-sm text-ink-muted">
          {emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
