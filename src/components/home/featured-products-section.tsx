import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { ProductGrid } from "@/components/product/product-grid";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import type { Product } from "@/types/product";

interface FeaturedProductsSectionProps {
  products: Product[];
}

export function FeaturedProductsSection({
  products,
}: FeaturedProductsSectionProps) {
  return (
    <section className="border-y border-line/70 bg-white/70 py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Produk Unggulan"
            title="Pilihan Virgin Coconut Oil Aljafar Coco"
            description="Kemasan resmi 100 ml dari daging kelapa murni, disertai contoh tampilan produk lain untuk pratinjau katalog."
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
          <ProductGrid products={products} />
        </Reveal>
      </Container>
    </section>
  );
}
