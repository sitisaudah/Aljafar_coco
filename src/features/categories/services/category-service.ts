import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/types/category";

import { CATEGORIES } from "../data/categories";

/** Mengambil kategori aktif dari Supabase (browser/client). */
export async function fetchCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured) {
    return CATEGORIES;
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("slug, name, description")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => ({
    slug: row.slug,
    name: row.name,
    description: row.description ?? "",
  }));
}

export function getCategoryName(slug: string): string {
  return CATEGORIES.find((category) => category.slug === slug)?.name ?? slug;
}
