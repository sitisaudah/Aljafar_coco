import type { Category } from "@/types/category";

/** Data kategori sementara. Akan digantikan tabel `categories` di Supabase. */
export const CATEGORIES: Category[] = [
  {
    slug: "virgin-coconut-oil",
    name: "Virgin Coconut Oil",
    description: "Minyak kelapa virgin dari 100% daging kelapa murni.",
  },
  {
    slug: "paket",
    name: "Paket",
    description: "Contoh kategori paket (placeholder tampilan).",
  },
];
