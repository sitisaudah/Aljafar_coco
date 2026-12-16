import type { Metadata } from "next";
import { Suspense } from "react";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { OrderDetailClient } from "@/components/orders/order-detail-client";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Detail Pesanan",
  description: "Rincian transaksi, bukti pembayaran, dan status pengiriman pesanan Aljafar Coco.",
};

async function OrderDetailWrapper({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderDetailClient orderId={id} />;
}

export default function OrderDetailPage({
  params,
}: PageProps<"/orders/[id]">) {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Pesanan Saya", href: ROUTES.orders },
            { label: "Detail Pesanan" },
          ]}
        />

        <Suspense fallback={<Skeleton className="h-96 w-full rounded-3xl" />}>
          <OrderDetailWrapper params={params} />
        </Suspense>
      </Container>
    </main>
  );
}
