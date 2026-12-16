import type { Article } from "@/types/article";

import { ARTICLES } from "../data/articles";

export async function fetchArticles(): Promise<Article[]> {
  return ARTICLES;
}

export async function fetchArticleBySlug(
  slug: string,
): Promise<Article | null> {
  return ARTICLES.find((article) => article.slug === slug) ?? null;
}

export async function fetchArticleSlugs(): Promise<string[]> {
  return ARTICLES.map((article) => article.slug);
}
