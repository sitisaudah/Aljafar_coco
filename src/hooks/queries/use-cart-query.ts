"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchCart } from "@/features/cart/services/cart-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export const cartQueryOptions = queryOptions({
  queryKey: queryKeys.cart.all,
  queryFn: fetchCart,
});

export function useCartQuery() {
  return useQuery(cartQueryOptions);
}
