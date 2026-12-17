"use client";

import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { fetchClientAuthState } from "@/features/auth/services/auth-service";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export const authSessionQueryOptions = queryOptions({
  queryKey: queryKeys.auth.session(),
  queryFn: fetchClientAuthState,
});

/**
 * Mengambil status sesi & profil user saat ini, sekaligus menyinkronkan cache
 * otomatis saat terjadi perubahan auth state (login, logout, refresh token).
 */
export function useAuthQuery() {
  const queryClient = useQueryClient();
  const query = useQuery(authSessionQueryOptions);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.cart.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
      ]);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [queryClient]);

  return query;
}
