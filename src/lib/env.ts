/**
 * Akses environment variables yang terpusat & type-safe.
 *
 * Catatan: variabel NEXT_PUBLIC_* harus dirujuk secara statis
 * (process.env.NEXT_PUBLIC_XXX) agar dapat di-inline oleh Next.js ke bundle client.
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export interface SupabaseEnv {
  url: string;
  anonKey: string;
}

export function getSupabaseEnv(): SupabaseEnv {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di file .env.local",
    );
  }

  return { url: supabaseUrl, anonKey: supabaseAnonKey };
}
