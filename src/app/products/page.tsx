import type { Metadata } from "next";
import { Suspense } from "react";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { ProductCatalogClient } from "@/components/product/product-catalog-client";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Katalog Produk",
  description:
    "Jelajahi produk Virgin Coconut Oil (VCO) Aljafar Coco langsung dari database. Cari, filter kategori, urutkan harga, dan pilih ukuran kemasan.",
};

export default function ProductsPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-8">
        <Breadcrumb
          items={[{ label: "Beranda", href: ROUTES.home }, { label: "Produk" }]}
        />

        <SectionHeading
          eyebrow="Katalog Aljafar Coco"
          title="Produk Virgin Coconut Oil"
          description="Temukan kemasan Aljafar Coco VCO dengan harga dan ketersediaan stok terkini."
        />

        <Suspense fallback={<ProductGridSkeleton count={3} />}>
          <ProductCatalogClient />
        </Suspense>
      </Container>
    </main>
  );
}
