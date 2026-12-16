"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createProductReview } from "@/features/reviews/services/review-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export function useCreateReviewMutation(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProductReview,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.reviews.byProduct(productId),
      });
    },
  });
}
