import type { Metadata } from "next";

import { ArticlesManager } from "@/components/admin/articles-manager";

export const metadata: Metadata = {
  title: "Manajemen Artikel",
};

export default function AdminArticlesPage() {
  return <ArticlesManager />;
}
