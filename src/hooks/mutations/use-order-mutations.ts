"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createOrderFromCart,
  uploadAndSubmitPaymentProof,
} from "@/features/orders/services/order-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export function useCreateOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrderFromCart,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.cart.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
  });
}

export function useSubmitPaymentProofMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadAndSubmitPaymentProof,
    onSuccess: async (_status, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.orders.detail(variables.orderId),
        }),
      ]);
    },
  });
}
