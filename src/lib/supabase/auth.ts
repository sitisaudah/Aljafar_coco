import "server-only";

import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

import { ROUTES } from "@/constants/routes";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { ProfileRow } from "@/types/database.types";

export interface AuthSession {
  user: User;
  profile: ProfileRow | null;
}

/**
 * Mengambil user & profil terverifikasi dari server Supabase (`auth.getUser()`).
 * Aman digunakan di Server Components, Route Handlers, dan Server Actions.
 */
export async function getServerAuthSession(): Promise<AuthSession | null> {
  if (!isSupabaseConfigured) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { user, profile: profile ?? null };
}

/** Mewajibkan user sudah login; jika belum, arahkan ke halaman login. */
export async function requireAuth(nextPath?: string): Promise<AuthSession> {
  const session = await getServerAuthSession();
  if (!session) {
    const query = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
    redirect(`${ROUTES.login}${query}`);
  }
  return session;
}

/**
 * Mewajibkan user memiliki role `admin` yang diverifikasi langsung di server
 * melalui tabel `profiles`.
 */
export async function requireAdmin(nextPath = ROUTES.admin): Promise<AuthSession> {
  const session = await getServerAuthSession();
  if (!session) {
    redirect(`${ROUTES.adminLogin}?next=${encodeURIComponent(nextPath)}`);
  }
  if (session.profile?.role !== "admin") {
    redirect(ROUTES.account);
  }
  return session;
}
