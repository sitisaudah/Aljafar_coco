import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import type {
  Product,
  ProductImage,
  ProductSortOption,
  ProductVariant,
} from "@/types/product";

import { PRODUCTS } from "../data/products";
import { applyProductFilters } from "../utils/product-filters";

export interface CatalogQueryParams {
  search?: string;
  categorySlug?: string;
  sort?: ProductSortOption;
  page?: number;
  pageSize?: number;
}

export interface PaginatedProducts {
  items: Product[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface RawProductRow {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  description: string;
  composition: string;
  packaging_type: string | null;
  is_featured: boolean;
  created_at: string;
  categories: { slug: string; name: string } | null;
  product_variants: {
    id: string;
    label: string;
    volume_ml: number | null;
    price: number;
    stock: number;
    is_active: boolean;
  }[];
  product_images: {
    storage_path: string;
    alt_text: string;
    sort_order: number;
    is_primary: boolean;
  }[];
}

/** Mengubah storage_path menjadi URL publik Supabase Storage (atau path lokal jika diawali /). */
export function resolveProductImageUrl(storagePath: string): string {
  if (
    storagePath.startsWith("http://") ||
    storagePath.startsWith("https://") ||
    storagePath.startsWith("/")
  ) {
    return storagePath;
  }

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return "/images/products/vco-100ml-main.jpg";

  const cleanPath = storagePath.replace(/^\/+/, "");
  return `${baseUrl}/storage/v1/object/public/product-images/${cleanPath}`;
}

function mapProductRow(row: RawProductRow): Product {
  const activeVariants: ProductVariant[] = (row.product_variants ?? [])
    .filter((variant) => variant.is_active)
    .sort((a, b) => a.price - b.price)
    .map((variant) => ({
      id: variant.id,
      label: variant.label,
      volumeMl: variant.volume_ml ?? 0,
      price: variant.price,
      stock: variant.stock,
    }));

  const sortedImages: ProductImage[] = [...(row.product_images ?? [])]
    .sort((a, b) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
      return a.sort_order - b.sort_order;
    })
    .map((image) => ({
      src: resolveProductImageUrl(image.storage_path),
      alt: image.alt_text || row.name,
    }));

  const fallbackImages: ProductImage[] =
    sortedImages.length > 0
      ? sortedImages
      : [
          {
            src: "/images/products/vco-100ml-main.jpg",
            alt: row.name,
          },
        ];

  const descriptionParagraphs = row.description
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    categorySlug: row.categories?.slug ?? "virgin-coconut-oil",
    categoryName: row.categories?.name ?? "Virgin Coconut Oil",
    shortDescription: row.short_description,
    description:
      descriptionParagraphs.length > 0
        ? descriptionParagraphs
        : [row.short_description],
    images: fallbackImages,
    variants: activeVariants,
    composition: row.composition,
    packaging: {
      netContent: activeVariants[0]?.label ?? "-",
      type: row.packaging_type ?? "Botol",
      notes: [
        "Kode produksi & tanggal baik digunakan sebelum: lihat bagian belakang kemasan.",
      ],
    },
    highlights: [
      "100% daging kelapa murni",
      "Diperas dingin tanpa pemanasan",
      "Menjaga kesegaran & aroma asli kelapa",
    ],
    isFeatured: row.is_featured,
    isPlaceholder: false,
    createdAt: row.created_at,
  };
}

/**
 * Mengambil daftar produk aktif dari Supabase dengan search, filter kategori,
 * sorting harga/nama/terbaru, dan pagination (digunakan oleh TanStack Query v5).
 */
export async function fetchProductsCatalog(
  params: CatalogQueryParams = {},
): Promise<PaginatedProducts> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.max(1, params.pageSize ?? 6);
  const sort = params.sort ?? "newest";

  if (!isSupabaseConfigured) {
    const filtered = applyProductFilters(PRODUCTS, {
      search: params.search,
      categorySlug: params.categorySlug,
      sort,
    });
    const totalCount = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const start = (page - 1) * pageSize;
    return {
      items: filtered.slice(start, start + pageSize),
      totalCount,
      page,
      pageSize,
      totalPages,
    };
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id,
      slug,
      name,
      short_description,
      description,
      composition,
      packaging_type,
      is_featured,
      created_at,
      categories ( slug, name ),
      product_variants ( id, label, volume_ml, price, stock, is_active ),
      product_images ( storage_path, alt_text, sort_order, is_primary )
    `,
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const mapped = ((data ?? []) as unknown as RawProductRow[]).map(mapProductRow);
  const filtered = applyProductFilters(mapped, {
    search: params.search,
    categorySlug: params.categorySlug,
    sort,
  });

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    totalCount,
    page: safePage,
    pageSize,
    totalPages,
  };
}

/** Mengambil detail produk berdasarkan slug langsung dari Supabase. */
export async function fetchProductDetailBySlug(
  slug: string,
): Promise<Product | null> {
  if (!isSupabaseConfigured) {
    return PRODUCTS.find((product) => product.slug === slug) ?? null;
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id,
      slug,
      name,
      short_description,
      description,
      composition,
      packaging_type,
      is_featured,
      created_at,
      categories ( slug, name ),
      product_variants ( id, label, volume_ml, price, stock, is_active ),
      product_images ( storage_path, alt_text, sort_order, is_primary )
    `,
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return mapProductRow(data as unknown as RawProductRow);
}

/** Mengambil produk unggulan aktif langsung dari Supabase (fallback ke produk aktif terbaru). */
export async function fetchFeaturedProductsLive(limit = 3): Promise<Product[]> {
  if (!isSupabaseConfigured) {
    return PRODUCTS.filter((product) => product.isFeatured).slice(0, limit);
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id,
      slug,
      name,
      short_description,
      description,
      composition,
      packaging_type,
      is_featured,
      created_at,
      categories ( slug, name ),
      product_variants ( id, label, volume_ml, price, stock, is_active ),
      product_images ( storage_path, alt_text, sort_order, is_primary )
    `,
    )
    .eq("is_active", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as unknown as RawProductRow[]).map(mapProductRow);
}

/** Helper untuk halaman statis / fallback saat prerender. */
export async function fetchProducts(): Promise<Product[]> {
  return PRODUCTS;
}

export async function fetchFeaturedProducts(limit = 3): Promise<Product[]> {
  return PRODUCTS.filter((product) => product.isFeatured).slice(0, limit);
}

export async function fetchProductBySlug(
  slug: string,
): Promise<Product | null> {
  return PRODUCTS.find((product) => product.slug === slug) ?? null;
}

export async function fetchProductSlugs(): Promise<string[]> {
  return PRODUCTS.map((product) => product.slug);
}

export async function fetchRelatedProducts(
  product: Product,
  limit = 3,
): Promise<Product[]> {
  return PRODUCTS.filter((item) => item.id !== product.id).slice(0, limit);
}
