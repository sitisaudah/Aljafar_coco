import type { Metadata } from "next";

import { CheckoutClient } from "@/components/checkout/checkout-client";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Lengkapi alamat pengiriman dan metode pembayaran pesanan Aljafar Coco Anda.",
};

export default function CheckoutPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Keranjang", href: ROUTES.cart },
            { label: "Checkout" },
          ]}
        />

        <SectionHeading
          eyebrow="Transaksi"
          title="Checkout Pesanan"
          description="Isi detail pengiriman dengan lengkap. Pesanan akan diproses secara aman melalui transaksi database."
        />

        <CheckoutClient />
      </Container>
    </main>
  );
}
