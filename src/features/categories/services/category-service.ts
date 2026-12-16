import type { Category } from "@/types/category";

import { CATEGORIES } from "../data/categories";

/** Layer akses data kategori. Nantinya diganti query Supabase. */
export async function fetchCategories(): Promise<Category[]> {
  return CATEGORIES;
}

export function getCategoryName(slug: string): string {
  return CATEGORIES.find((category) => category.slug === slug)?.name ?? slug;
}
