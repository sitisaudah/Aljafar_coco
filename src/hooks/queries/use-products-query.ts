"use client";

import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";

import { fetchCategories } from "@/features/categories/services/category-service";
import {
  fetchFeaturedProductsLive,
  fetchProductDetailBySlug,
  fetchProductsCatalog,
  type CatalogQueryParams,
} from "@/features/products/services/product-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export function productsCatalogQueryOptions(params: CatalogQueryParams) {
  return queryOptions({
    queryKey: queryKeys.products.list(params as Record<string, unknown>),
    queryFn: () => fetchProductsCatalog(params),
    placeholderData: keepPreviousData,
  });
}

export function productDetailQueryOptions(slug: string) {
  return queryOptions({
    queryKey: queryKeys.products.detail(slug),
    queryFn: () => fetchProductDetailBySlug(slug),
    enabled: Boolean(slug),
  });
}

export const categoriesQueryOptions = queryOptions({
  queryKey: queryKeys.categories.all,
  queryFn: fetchCategories,
});

export function useProductsCatalogQuery(params: CatalogQueryParams) {
  return useQuery(productsCatalogQueryOptions(params));
}

export function useProductDetailQuery(slug: string) {
  return useQuery(productDetailQueryOptions(slug));
}

export function useFeaturedProductsQuery(limit = 3) {
  return useQuery({
    queryKey: [...queryKeys.products.all, "featured", limit] as const,
    queryFn: () => fetchFeaturedProductsLive(limit),
  });
}

export function useCategoriesQuery() {
  return useQuery(categoriesQueryOptions);
}
