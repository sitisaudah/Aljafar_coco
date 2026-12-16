/**
 * Akses environment variables yang terpusat & type-safe.
 *
 * Catatan:
 * - Variabel NEXT_PUBLIC_* dirujuk secara statis agar di-inline oleh Next.js ke client.
 * - Mendukung NEXT_PUBLIC_SUPABASE_ANON_KEY maupun NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
 * - JANGAN pernah menambahkan SUPABASE_SERVICE_ROLE_KEY di sini atau mengekspornya ke browser.
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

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
