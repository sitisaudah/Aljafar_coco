import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchCategories } from "@/features/categories/services/category-service";
import { fetchProducts } from "@/features/products/services/product-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export const productsQueryOptions = queryOptions({
  queryKey: queryKeys.products.list(),
  queryFn: fetchProducts,
});

export const categoriesQueryOptions = queryOptions({
  queryKey: queryKeys.categories.all,
  queryFn: fetchCategories,
});

export function useProductsQuery() {
  return useQuery(productsQueryOptions);
}

export function useCategoriesQuery() {
  return useQuery(categoriesQueryOptions);
}
