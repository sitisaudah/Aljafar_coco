import type { Metadata } from "next";

import { InventoryManager } from "@/components/admin/inventory-manager";

export const metadata: Metadata = {
  title: "Manajemen Stok",
};

export default function AdminInventoryPage() {
  return <InventoryManager />;
}
