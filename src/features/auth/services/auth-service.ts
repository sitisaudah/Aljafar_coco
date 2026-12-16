import type { User } from "@supabase/supabase-js";

import { ROUTES } from "@/constants/routes";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from "@/lib/validations/auth";
import type { ProfileRow } from "@/types/database.types";

export interface ClientAuthState {
  user: User | null;
  profile: ProfileRow | null;
}

function getOrigin(): string {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "";
}

function ensureConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error(
      "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local terlebih dahulu.",
    );
  }
}

/** Mengambil user dan profil yang sedang login di browser. */
export async function fetchClientAuthState(): Promise<ClientAuthState> {
  if (!isSupabaseConfigured) {
    return { user: null, profile: null };
  }

  const supabase = createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { user, profile: profile ?? null };
}

/**
 * Registrasi pelanggan baru.
 * Role TIDAK pernah dikirim dari client; trigger database selalu menetapkan role 'customer'.
 */
export async function registerCustomer(input: RegisterInput) {
  ensureConfigured();
  const supabase = createClient();

  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      emailRedirectTo: `${getOrigin()}${ROUTES.authCallback}?next=${ROUTES.account}`,
      data: {
        full_name: input.fullName,
        phone: input.phone || null,
      },
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    user: data.user,
    requiresEmailConfirmation: Boolean(data.user && !data.session),
  };
}

/** Login menggunakan email & kata sandi. */
export async function loginWithPassword(input: LoginInput) {
  ensureConfigured();
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

/** Logout dari sesi aktif. */
export async function logoutUser() {
  ensureConfigured();
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}

/** Mengirim email tautan reset kata sandi. */
export async function sendPasswordResetEmail(input: ForgotPasswordInput) {
  ensureConfigured();
  const supabase = createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(input.email, {
    redirectTo: `${getOrigin()}${ROUTES.authCallback}?next=${ROUTES.resetPassword}`,
  });

  if (error) {
    throw new Error(error.message);
  }
}

/** Memperbarui kata sandi baru setelah membuka tautan reset. */
export async function updateUserPassword(input: ResetPasswordInput) {
  ensureConfigured();
  const supabase = createClient();

  const { error } = await supabase.auth.updateUser({
    password: input.password,
  });

  if (error) {
    throw new Error(error.message);
  }
}

/** Memperbarui data profil milik user yang sedang login (tanpa menyentuh kolom role). */
export async function updateOwnProfile(input: UpdateProfileInput) {
  ensureConfigured();
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Silakan masuk terlebih dahulu.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: input.fullName,
      phone: input.phone || null,
    })
    .eq("id", user.id)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
