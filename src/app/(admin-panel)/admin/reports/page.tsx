import type { Metadata } from "next";

import { ReportsManager } from "@/components/admin/reports-manager";

export const metadata: Metadata = {
  title: "Laporan Penjualan",
};

export default function AdminReportsPage() {
  return <ReportsManager />;
}
