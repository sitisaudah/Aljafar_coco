"use client";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { SearchBar } from "@/components/common/search-bar";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import {
  isSortOption,
  SORT_OPTIONS,
} from "@/features/products/utils/product-filters";
import {
  useCategoriesQuery,
  useProductsCatalogQuery,
} from "@/hooks/queries/use-products-query";
import { cn } from "@/lib/utils/cn";
import type { ProductSortOption } from "@/types/product";

const PAGE_SIZE = 6;

export function ProductCatalogClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "";
  const initialSortParam = searchParams.get("sort");
  const initialSort: ProductSortOption = isSortOption(initialSortParam)
    ? initialSortParam
    : "newest";

  const [search, setSearch] = useState(initialQuery);
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [sort, setSort] = useState<ProductSortOption>(initialSort);
  const [page, setPage] = useState(1);

  const { data: categories = [] } = useCategoriesQuery();
  const {
    data: catalog,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useProductsCatalogQuery({
    search: search.trim() || undefined,
    categorySlug: categorySlug || undefined,
    sort,
    page,
    pageSize: PAGE_SIZE,
  });

  const hasActiveFilter = Boolean(search || categorySlug || sort !== "newest");

  const handleReset = () => {
    setSearch("");
    setCategorySlug("");
    setSort("newest");
    setPage(1);
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <SearchBar
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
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
                  if (isSortOption(next)) {
                    setSort(next);
                    setPage(1);
                  }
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

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line/70 pt-5">
          <span className="mr-1 text-xs font-semibold tracking-wider text-ink-muted uppercase">
            Kategori:
          </span>
          <button
            type="button"
            onClick={() => {
              setCategorySlug("");
              setPage(1);
            }}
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
              onClick={() => {
                setCategorySlug(category.slug);
                setPage(1);
              }}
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
      </div>

      {isLoading ? (
        <ProductGridSkeleton count={3} />
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-3xl border border-red-200 bg-red-50/70 px-6 py-12 text-center"
        >
          <AlertCircle className="size-7 text-red-600" aria-hidden />
          <h3 className="mt-3 text-lg font-semibold text-red-900">
            Gagal memuat katalog produk
          </h3>
          <p className="mt-1 max-w-md text-sm text-red-700">
            {error instanceof Error
              ? error.message
              : "Terjadi kesalahan saat menghubungi server."}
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
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <p>
              Menampilkan{" "}
              <span className="font-semibold text-ink">
                {catalog?.items.length ?? 0}
              </span>{" "}
              dari {catalog?.totalCount ?? 0} produk
              {isFetching ? " (memperbarui...)" : ""}
            </p>
            {catalog && catalog.totalPages > 1 && (
              <p>
                Halaman {catalog.page} dari {catalog.totalPages}
              </p>
            )}
          </div>

          <ProductGrid
            products={catalog?.items ?? []}
            emptyTitle={
              hasActiveFilter
                ? "Produk tidak ditemukan"
                : "Belum ada produk aktif di katalog"
            }
            emptyDescription={
              hasActiveFilter
                ? "Coba ubah kata kunci pencarian atau reset filter untuk melihat seluruh produk."
                : "Produk yang ditambahkan oleh admin ke Supabase akan tampil secara otomatis di halaman ini."
            }
          />

          {catalog && catalog.totalPages > 1 && (
            <nav
              aria-label="Pagination katalog produk"
              className="flex items-center justify-center gap-2 pt-4"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={catalog.page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              >
                <ChevronLeft className="size-4" aria-hidden />
                Sebelumnya
              </Button>
              <span className="px-3 text-xs font-medium text-ink-muted">
                {catalog.page} / {catalog.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={catalog.page >= catalog.totalPages}
                onClick={() =>
                  setPage((prev) => Math.min(catalog.totalPages, prev + 1))
                }
              >
                Berikutnya
                <ChevronRight className="size-4" aria-hidden />
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
