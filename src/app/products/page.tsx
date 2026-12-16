import type { Metadata } from "next";
import { Suspense } from "react";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { ProductCatalogClient } from "@/components/product/product-catalog-client";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/routes";
import { fetchCategories } from "@/features/categories/services/category-service";
import { fetchProducts } from "@/features/products/services/product-service";

export const metadata: Metadata = {
  title: "Katalog Produk",
  description:
    "Jelajahi produk Virgin Coconut Oil (VCO) Aljafar Coco. Cari, filter kategori dan ukuran kemasan dengan mudah.",
};

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    fetchProducts(),
    fetchCategories(),
  ]);

  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-8">
        <Breadcrumb
          items={[{ label: "Beranda", href: ROUTES.home }, { label: "Produk" }]}
        />

        <SectionHeading
          eyebrow="Katalog Aljafar Coco"
          title="Produk Virgin Coconut Oil"
          description="Temukan kemasan Aljafar Coco VCO yang sesuai kebutuhan Anda. Harga dan stok resmi akan ditampilkan setelah sinkronisasi data toko."
        />

        <Suspense fallback={<ProductGridSkeleton count={3} />}>
          <ProductCatalogClient products={products} categories={categories} />
        </Suspense>
      </Container>
    </main>
  );
}
