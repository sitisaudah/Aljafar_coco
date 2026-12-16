import { ArrowLeft, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import {
  fetchArticleBySlug,
  fetchArticles,
  fetchArticleSlugs,
} from "@/features/articles/services/article-service";

export async function generateStaticParams() {
  const slugs = await fetchArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = await fetchArticleBySlug(slug);

  if (!article) {
    return { title: "Artikel Tidak Ditemukan" };
  }

  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function ArticleDetailPage({
  params,
}: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const [article, allArticles] = await Promise.all([
    fetchArticleBySlug(slug),
    fetchArticles(),
  ]);

  if (!article) {
    notFound();
  }

  const otherArticles = allArticles.filter((item) => item.slug !== article.slug);

  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="max-w-4xl space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Artikel", href: ROUTES.articles },
            { label: article.title },
          ]}
        />

        <article className="space-y-8">
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
              <span className="rounded-full bg-olive/10 px-3 py-1 font-medium text-olive">
                {article.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden />
                {article.readingMinutes} menit baca
              </span>
            </div>

            <h1 className="text-3xl leading-tight font-semibold text-olive sm:text-4xl lg:text-[2.6rem]">
              {article.title}
            </h1>

            <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
              {article.excerpt}
            </p>
          </header>

          <div className="relative aspect-[3/2] overflow-hidden rounded-[2rem] border border-line bg-white">
            <Image
              src={article.coverImage}
              alt={article.title}
              fill
              preload
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
            />
          </div>

          <div className="space-y-8 rounded-[2rem] border border-line bg-white p-7 sm:p-10">
            {article.sections.map((section, index) => (
              <section key={index} className="space-y-4">
                {section.heading && (
                  <h2 className="text-2xl font-semibold text-olive">
                    {section.heading}
                  </h2>
                )}
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-sm leading-relaxed text-ink/90 sm:text-base sm:leading-7"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.list && (
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink/90 sm:text-base">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
          <Link
            href={ROUTES.articles}
            className={buttonVariants({ variant: "outline" })}
          >
            <ArrowLeft className="size-4" aria-hidden />
            Kembali ke Daftar Artikel
          </Link>
          <Link
            href={ROUTES.products}
            className={buttonVariants({ variant: "primary" })}
          >
            Lihat Produk Aljafar Coco
          </Link>
        </div>

        {otherArticles.length > 0 && (
          <section className="space-y-6 border-t border-line pt-10">
            <h2 className="text-2xl font-semibold text-olive">
              Artikel Lainnya
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {otherArticles.map((item) => (
                <Link
                  key={item.slug}
                  href={ROUTES.articleDetail(item.slug)}
                  className="group rounded-2xl border border-line bg-white p-5 transition-colors hover:border-leaf/60"
                >
                  <p className="text-xs font-medium text-leaf">
                    {item.category}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold text-ink transition-colors group-hover:text-olive">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                    {item.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
}
