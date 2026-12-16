import type { Metadata } from "next";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { OrdersClient } from "@/components/orders/orders-client";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Pesanan Saya",
  description: "Pantau daftar pesanan, status pembayaran, dan resi pengiriman Aljafar Coco.",
};

export default function OrdersPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Akun Saya", href: ROUTES.account },
            { label: "Pesanan Saya" },
          ]}
        />

        <SectionHeading
          eyebrow="Riwayat Belanja"
          title="Pesanan Saya"
          description="Lihat status pembayaran, pengiriman, dan detail setiap transaksi Anda."
        />

        <OrdersClient />
      </Container>
    </main>
  );
}
