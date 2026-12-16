import { ArrowRight, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { ROUTES } from "@/constants/routes";
import { fetchArticles } from "@/features/articles/services/article-service";

export const metadata: Metadata = {
  title: "Artikel Edukasi",
  description:
    "Baca artikel edukasi seputar Virgin Coconut Oil (VCO), proses peras dingin, dan panduan penyimpanan.",
};

export default async function ArticlesPage() {
  const articles = await fetchArticles();

  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Artikel" },
          ]}
        />

        <SectionHeading
          eyebrow="Artikel Edukasi"
          title="Bacaan Seputar Virgin Coconut Oil"
          description="Panduan ringkas dan informatif untuk mengenal karakter alami, perbedaan minyak kelapa, serta cara merawat produk VCO Anda."
        />

        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <article
              key={article.slug}
              className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-leaf/50 hover:shadow-md"
            >
              <Link
                href={ROUTES.articleDetail(article.slug)}
                className="relative aspect-[3/2] overflow-hidden bg-cream"
              >
                <Image
                  src={article.coverImage}
                  alt={article.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span className="font-medium text-leaf">
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden />
                    {article.readingMinutes} menit baca
                  </span>
                </div>
                <h2 className="mt-3 text-xl leading-snug font-semibold text-ink transition-colors group-hover:text-olive">
                  <Link href={ROUTES.articleDetail(article.slug)}>
                    {article.title}
                  </Link>
                </h2>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-muted">
                  {article.excerpt}
                </p>
                <Link
                  href={ROUTES.articleDetail(article.slug)}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-olive transition-colors hover:text-forest"
                >
                  Baca artikel
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </main>
  );
}
