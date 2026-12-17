"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchCart } from "@/features/cart/services/cart-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export const cartQueryOptions = queryOptions({
  queryKey: queryKeys.cart.all,
  queryFn: fetchCart,
  // Selalu ambil harga & stok terbaru dari database saat komponen keranjang/checkout dibuka.
  staleTime: 0,
});

export function useCartQuery() {
  return useQuery(cartQueryOptions);
}
