import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { ROUTES } from "@/constants/routes";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/env";
import type { Database } from "@/types/database.types";

const AUTH_GUEST_ONLY_PATHS: string[] = [ROUTES.login, ROUTES.register];

/**
 * Me-refresh session Supabase Auth di setiap request (dipanggil dari src/proxy.ts)
 * serta memberikan proteksi awal untuk route `/admin` dan guest-only auth routes.
 * Jika environment variables belum diisi, request diteruskan tanpa perubahan.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (!isSupabaseConfigured) {
    return response;
  }

  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([key, value]) =>
          response.headers.set(key, value),
        );
      },
    },
  });

  // Jangan menaruh logika lain di antara createServerClient dan getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Proteksi area /admin (kecuali /admin/login): wajib login & role admin diverifikasi di server
  if (
    pathname.startsWith(ROUTES.admin) &&
    pathname !== ROUTES.adminLogin
  ) {
    if (!user) {
      const loginUrl = new URL(ROUTES.adminLogin, request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      return NextResponse.redirect(new URL(ROUTES.account, request.url));
    }
  }

  // Jika sudah login, arahkan /login & /register ke /account
  if (user && AUTH_GUEST_ONLY_PATHS.includes(pathname)) {
    return NextResponse.redirect(new URL(ROUTES.account, request.url));
  }

  return response;
}
