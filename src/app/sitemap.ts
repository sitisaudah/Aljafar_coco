import type { MetadataRoute } from "next";

import { ARTICLES } from "@/features/articles/data/articles";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://aljafar-coco.vercel.app";

  const staticRoutes = [
    "",
    "/products",
    "/about",
    "/about-vco",
    "/articles",
    "/faq",
    "/contact",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const articleRoutes = ARTICLES.map((article) => ({
    url: `${baseUrl}/articles/${article.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...articleRoutes];
}
