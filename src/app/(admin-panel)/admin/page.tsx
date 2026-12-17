import type { Metadata } from "next";

import { DashboardClient } from "@/components/admin/dashboard-client";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  description: "Ringkasan penjualan, pesanan, produk, dan stok Aljafar Coco.",
};

export default function AdminDashboardPage() {
  return <DashboardClient />;
}
