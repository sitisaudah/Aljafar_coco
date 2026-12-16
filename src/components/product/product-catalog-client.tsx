"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { SearchBar } from "@/components/common/search-bar";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import {
  applyProductFilters,
  collectSizes,
  isSortOption,
  SORT_OPTIONS,
} from "@/features/products/utils/product-filters";
import { cn } from "@/lib/utils/cn";
import type { Category } from "@/types/category";
import type { Product, ProductSortOption } from "@/types/product";

interface ProductCatalogClientProps {
  products: Product[];
  categories: Category[];
}

export function ProductCatalogClient({
  products,
  categories,
}: ProductCatalogClientProps) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "";
  const initialSortParam = searchParams.get("sort");
  const initialSort: ProductSortOption = isSortOption(initialSortParam)
    ? initialSortParam
    : "newest";

  const [search, setSearch] = useState(initialQuery);
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [size, setSize] = useState("");
  const [sort, setSort] = useState<ProductSortOption>(initialSort);

  const availableSizes = useMemo(() => collectSizes(products), [products]);

  const filteredProducts = useMemo(
    () =>
      applyProductFilters(products, {
        search,
        categorySlug: categorySlug || undefined,
        size: size || undefined,
        sort,
      }),
    [products, search, categorySlug, size, sort],
  );

  const hasActiveFilter = Boolean(search || categorySlug || size || sort !== "newest");

  const handleReset = () => {
    setSearch("");
    setCategorySlug("");
    setSize("");
    setSort("newest");
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Cari nama produk atau deskripsi..."
            className="lg:max-w-md"
          />

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-ink-muted">
              <SlidersHorizontal className="size-4 text-olive" aria-hidden />
              <span>Urutkan:</span>
              <select
                value={sort}
                onChange={(event) => {
                  const next = event.target.value;
                  if (isSortOption(next)) setSort(next);
                }}
                aria-label="Urutkan produk"
                className="h-10 rounded-full border border-line bg-cream px-4 text-xs font-medium text-ink focus:border-olive focus:outline-none"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            {hasActiveFilter && (
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RotateCcw className="size-3.5" aria-hidden />
                Reset
              </Button>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-line/70 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold tracking-wider text-ink-muted uppercase">
              Kategori:
            </span>
            <button
              type="button"
              onClick={() => setCategorySlug("")}
              className={cn(
                "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                categorySlug === ""
                  ? "bg-olive text-white"
                  : "bg-cream text-ink hover:bg-beige/60",
              )}
            >
              Semua
            </button>
            {categories.map((category) => (
              <button
                key={category.slug}
                type="button"
                onClick={() => setCategorySlug(category.slug)}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  categorySlug === category.slug
                    ? "bg-olive text-white"
                    : "bg-cream text-ink hover:bg-beige/60",
                )}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold tracking-wider text-ink-muted uppercase">
              Ukuran:
            </span>
            <button
              type="button"
              onClick={() => setSize("")}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                size === ""
                  ? "bg-forest text-white"
                  : "bg-cream text-ink hover:bg-beige/60",
              )}
            >
              Semua
            </button>
            {availableSizes.map((itemSize) => (
              <button
                key={itemSize}
                type="button"
                onClick={() => setSize(itemSize)}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  size === itemSize
                    ? "bg-forest text-white"
                    : "bg-cream text-ink hover:bg-beige/60",
                )}
              >
                {itemSize}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-ink-muted">
        <p>
          Menampilkan{" "}
          <span className="font-semibold text-ink">
            {filteredProducts.length}
          </span>{" "}
          dari {products.length} produk
        </p>
      </div>

      <ProductGrid products={filteredProducts} />
    </div>
  );
}
