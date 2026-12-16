import type { Metadata } from "next";

import { CartClient } from "@/components/cart/cart-client";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Keranjang Belanja",
  description: "Kelola produk pilihan Anda di keranjang belanja Aljafar Coco.",
};

export default function CartPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Keranjang" },
          ]}
        />

        <SectionHeading
          eyebrow="Belanja"
          title="Keranjang Belanja"
          description="Periksa kembali produk dan jumlah pesanan Anda sebelum melanjutkan ke checkout."
        />

        <CartClient />
      </Container>
    </main>
  );
}
