import { ArrowRight, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import type { Article } from "@/types/article";

interface ArticlesSectionProps {
  articles: Article[];
}

export function ArticlesSection({ articles }: ArticlesSectionProps) {
  return (
    <section className="border-t border-line/70 bg-white/70 py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Artikel Edukasi"
            title="Wawasan Seputar Virgin Coconut Oil"
            description="Kenali lebih jauh proses alami, perbedaan minyak kelapa, hingga tips penyimpanan VCO di rumah."
            action={
              <Link
                href={ROUTES.articles}
                className={buttonVariants({ variant: "outline" })}
              >
                Semua Artikel
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {articles.map((article, index) => (
            <Reveal key={article.slug} delayMs={index * 80}>
              <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-leaf/50 hover:shadow-md">
                <Link
                  href={ROUTES.articleDetail(article.slug)}
                  className="relative aspect-[3/2] overflow-hidden bg-cream"
                >
                  <Image
                    src={article.coverImage}
                    alt={article.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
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
                  <h3 className="mt-3 text-lg leading-snug font-semibold text-ink transition-colors group-hover:text-olive">
                    <Link href={ROUTES.articleDetail(article.slug)}>
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-muted">
                    {article.excerpt}
                  </p>
                  <Link
                    href={ROUTES.articleDetail(article.slug)}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-olive transition-colors hover:text-forest"
                  >
                    Baca selengkapnya
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
