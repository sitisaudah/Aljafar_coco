import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { ProductDetailClient } from "@/components/product/product-detail-client";
import { ProductGrid } from "@/components/product/product-grid";
import { NUTRITION_FACTS } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { getCategoryName } from "@/features/categories/services/category-service";
import {
  fetchProductBySlug,
  fetchProductSlugs,
  fetchRelatedProducts,
} from "@/features/products/services/product-service";

export async function generateStaticParams() {
  const slugs = await fetchProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);

  if (!product) {
    return { title: "Produk Tidak Ditemukan" };
  }

  return {
    title: product.name,
    description: product.shortDescription,
  };
}

export default async function ProductDetailPage({
  params,
}: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [relatedProducts, categoryName] = await Promise.all([
    fetchRelatedProducts(product, 3),
    Promise.resolve(getCategoryName(product.categorySlug)),
  ]);

  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-16">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Produk", href: ROUTES.products },
            { label: product.name },
          ]}
        />

        <ProductDetailClient product={product} categoryName={categoryName} />

        {/* Deskripsi & Nilai Gizi */}
        <section className="grid gap-8 border-t border-line pt-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-2xl font-semibold text-olive">
              Deskripsi Produk
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              {product.description.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {product.packaging.notes.length > 0 && (
              <div className="rounded-2xl border border-line bg-white p-5">
                <h3 className="font-sans text-sm font-semibold text-ink">
                  Catatan Kemasan
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-muted">
                  {product.packaging.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {!product.isPlaceholder && (
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-line bg-white p-6">
                <h2 className="text-lg font-semibold text-olive">
                  Informasi Nilai Gizi
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Sesuai label kemasan · {NUTRITION_FACTS.servingsPerPack} ·
                  Energi total {NUTRITION_FACTS.energy}
                </p>

                <dl className="mt-4 divide-y divide-line/70 text-sm">
                  {NUTRITION_FACTS.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between py-2.5"
                    >
                      <dt className="text-ink-muted">{row.label}</dt>
                      <dd className="font-medium text-ink">
                        {row.amount}
                        {row.dailyValue ? (
                          <span className="ml-2 text-xs text-ink-muted">
                            ({row.dailyValue} AKG)
                          </span>
                        ) : null}
                      </dd>
                    </div>
                  ))}
                </dl>

                <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
                  * {NUTRITION_FACTS.note}
                </p>
              </div>
            </div>
          )}
        </section>

        {relatedProducts.length > 0 && (
          <section className="space-y-8 border-t border-line pt-12">
            <SectionHeading
              eyebrow="Produk Lainnya"
              title="Jelajahi Pilihan Lain"
            />
            <ProductGrid products={relatedProducts} />
          </section>
        )}
      </Container>
    </main>
  );
}
