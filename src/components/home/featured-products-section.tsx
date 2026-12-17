"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { ProductGrid } from "@/components/product/product-grid";
import { Button, buttonVariants } from "@/components/ui/button";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/routes";
import { useFeaturedProductsQuery } from "@/hooks/queries/use-products-query";
import type { Product } from "@/types/product";

interface FeaturedProductsSectionProps {
  fallbackProducts?: Product[];
}

export function FeaturedProductsSection({
  fallbackProducts = [],
}: FeaturedProductsSectionProps) {
  const { data, isLoading, isError, refetch } = useFeaturedProductsQuery(3);

  // Tampilkan produk nyata dari Supabase jika sudah tersedia;
  // jika tabel produk masih kosong, tampilkan fallback visual sementara.
  const displayProducts =
    data && data.length > 0 ? data : fallbackProducts;

  return (
    <section className="border-y border-line/70 bg-white/70 py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Produk Unggulan"
            title="Pilihan Virgin Coconut Oil Aljafar Coco"
            description="Produk pilihan langsung dari katalog Aljafar Coco dengan informasi ukuran kemasan, harga, dan stok terkini."
            action={
              <Link
                href={ROUTES.products}
                className={buttonVariants({ variant: "outline" })}
              >
                Lihat Semua Produk
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
        </Reveal>

        <Reveal delayMs={100} className="mt-12">
          {isLoading ? (
            <ProductGridSkeleton count={3} />
          ) : isError ? (
            <div className="flex flex-col items-center rounded-3xl border border-red-200 bg-red-50/70 px-6 py-10 text-center">
              <AlertCircle className="size-6 text-red-600" aria-hidden />
              <p className="mt-2 text-sm text-red-700">
                Gagal memuat produk unggulan dari server.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
                className="mt-3 bg-white"
              >
                Coba Lagi
              </Button>
            </div>
          ) : (
            <ProductGrid products={displayProducts} />
          )}
        </Reveal>
      </Container>
    </section>
  );
}
