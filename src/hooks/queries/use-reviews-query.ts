"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import {
  fetchEligibleReviewOrders,
  fetchProductReviews,
} from "@/features/reviews/services/review-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export function productReviewsQueryOptions(productId: string) {
  return queryOptions({
    queryKey: queryKeys.reviews.byProduct(productId),
    queryFn: () => fetchProductReviews(productId),
    enabled: Boolean(productId),
  });
}

export function useProductReviewsQuery(productId: string) {
  return useQuery(productReviewsQueryOptions(productId));
}

export function useEligibleReviewOrdersQuery(productId: string, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.reviews.byProduct(productId), "eligible"] as const,
    queryFn: () => fetchEligibleReviewOrders(productId),
    enabled: Boolean(productId) && enabled,
  });
}
