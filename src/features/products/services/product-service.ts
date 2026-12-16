import type { Product } from "@/types/product";

import { PRODUCTS } from "../data/products";

/**
 * Layer akses data produk.
 * Saat ini membaca data lokal; nantinya diganti query Supabase
 * tanpa perlu mengubah komponen yang memakainya.
 */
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
