import type { Metadata } from "next";
import { Suspense } from "react";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { ProductDetailClient } from "@/components/product/product-detail-client";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/routes";
import {
  fetchProductBySlug,
  fetchProductSlugs,
} from "@/features/products/services/product-service";

export async function generateStaticParams() {
  const slugs = await fetchProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const fallback = await fetchProductBySlug(slug);

  return {
    title: fallback?.name ?? "Detail Produk",
    description:
      fallback?.shortDescription ??
      "Lihat detail produk, harga, stok, dan ulasan Aljafar Coco Virgin Coconut Oil.",
  };
}

async function ProductDetailWrapper({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fallbackProduct = await fetchProductBySlug(slug);

  return (
    <div className="space-y-10">
      <Breadcrumb
        items={[
          { label: "Beranda", href: ROUTES.home },
          { label: "Produk", href: ROUTES.products },
          { label: fallbackProduct?.name ?? slug },
        ]}
      />
      <ProductDetailClient slug={slug} initialProduct={fallbackProduct} />
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: PageProps<"/products/[slug]">) {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container>
        <Suspense fallback={<Skeleton className="h-[520px] w-full rounded-3xl" />}>
          <ProductDetailWrapper params={params} />
        </Suspense>
      </Container>
    </main>
  );
}
