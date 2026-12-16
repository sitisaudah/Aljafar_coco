import type {
  Product,
  ProductFilters,
  ProductSortOption,
} from "@/types/product";

/** Harga terendah dari seluruh varian; null jika belum ada harga. */
export function getLowestPrice(product: Product): number | null {
  const prices = product.variants
    .map((variant) => variant.price)
    .filter((price): price is number => price !== null);

  return prices.length > 0 ? Math.min(...prices) : null;
}

export function getProductSizes(product: Product): string[] {
  return product.variants.map((variant) => variant.label);
}

/** Seluruh ukuran unik dari daftar produk (untuk opsi filter). */
export function collectSizes(products: Product[]): string[] {
  return Array.from(new Set(products.flatMap(getProductSizes)));
}

function compareNullablePrice(
  a: number | null,
  b: number | null,
  direction: 1 | -1,
): number {
  // Produk tanpa harga selalu diletakkan paling akhir.
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return (a - b) * direction;
}

const sorters: Record<ProductSortOption, (a: Product, b: Product) => number> =
  {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    "name-asc": (a, b) => a.name.localeCompare(b.name, "id"),
    "price-asc": (a, b) =>
      compareNullablePrice(getLowestPrice(a), getLowestPrice(b), 1),
    "price-desc": (a, b) =>
      compareNullablePrice(getLowestPrice(a), getLowestPrice(b), -1),
  };

/** Filter + sorting murni (pure function) agar mudah diuji & dipakai ulang. */
export function applyProductFilters(
  products: Product[],
  { search, categorySlug, size, sort = "newest" }: ProductFilters,
): Product[] {
  const keyword = search?.trim().toLowerCase();

  return products
    .filter((product) => {
      if (keyword) {
        const haystack =
          `${product.name} ${product.shortDescription}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      if (categorySlug && product.categorySlug !== categorySlug) return false;
      if (size && !getProductSizes(product).includes(size)) return false;
      return true;
    })
    .sort(sorters[sort]);
}

export const SORT_OPTIONS: { value: ProductSortOption; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "name-asc", label: "Nama (A–Z)" },
  { value: "price-asc", label: "Harga terendah" },
  { value: "price-desc", label: "Harga tertinggi" },
];

export function isSortOption(value: string | null): value is ProductSortOption {
  return SORT_OPTIONS.some((option) => option.value === value);
}
