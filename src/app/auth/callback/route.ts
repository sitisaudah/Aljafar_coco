import { NextResponse, type NextRequest } from "next/server";

import { ROUTES } from "@/constants/routes";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

/**
 * Callback PKCE untuk verifikasi email registrasi dan tautan reset kata sandi.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next") ?? ROUTES.account;

  // Pastikan redirect hanya ke path internal (cegah open redirect).
  const safeNext =
    rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : ROUTES.account;

  if (!isSupabaseConfigured || !code) {
    return NextResponse.redirect(`${origin}${ROUTES.login}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      `${origin}${ROUTES.login}?error=auth_callback_failed`,
    );
  }

  return NextResponse.redirect(`${origin}${safeNext}`);
}
