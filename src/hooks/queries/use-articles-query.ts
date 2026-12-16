"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchArticles } from "@/features/articles/services/article-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export const articlesQueryOptions = queryOptions({
  queryKey: queryKeys.articles.list(),
  queryFn: fetchArticles,
});

export function useArticlesQuery() {
  return useQuery(articlesQueryOptions);
}
