import { createClient } from "@/lib/supabase/client";
import type { OrderStatus } from "@/types/database.types";

export interface SalesSeriesPoint {
  label: string;
  revenue: number;
  transactions: number;
}

export interface TopProductItem {
  productName: string;
  variantLabel: string;
  quantitySold: number;
  revenue: number;
}

export interface DashboardSummary {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  salesSeries: SalesSeriesPoint[];
  recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    totalAmount: number;
    status: OrderStatus;
    createdAt: string;
  }[];
  topProducts: TopProductItem[];
  lowStockItems: {
    variantId: string;
    productName: string;
    variantLabel: string;
    stock: number;
  }[];
}

export interface SalesReportData {
  totalRevenue: number;
  transactionCount: number;
  daily: SalesSeriesPoint[];
  monthly: SalesSeriesPoint[];
  topProducts: TopProductItem[];
  transactions: {
    orderNumber: string;
    createdAt: string;
    customerName: string;
    status: OrderStatus;
    totalAmount: number;
  }[];
}

const REVENUE_STATUSES: OrderStatus[] = [
  "paid",
  "processing",
  "shipped",
  "completed",
];

/** Mengambil seluruh ringkasan Dashboard Admin langsung dari database Supabase. */
export async function fetchAdminDashboard(): Promise<DashboardSummary> {
  const supabase = createClient();

  const [ordersRes, productsCountRes, customersCountRes, variantsRes, itemsRes] =
    await Promise.all([
      supabase
        .from("orders")
        .select(
          "id, order_number, total_amount, status, created_at, shipping_address_snapshot",
        )
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "customer"),
      supabase
        .from("product_variants")
        .select("id, label, stock, products ( name )")
        .lte("stock", 5)
        .order("stock", { ascending: true })
        .limit(8),
      supabase
        .from("order_items")
        .select(
          "product_name_snapshot, variant_label_snapshot, quantity, line_total, orders!inner(status)",
        )
        .in("orders.status", REVENUE_STATUSES)
        .limit(500),
    ]);

  if (ordersRes.error) throw new Error(ordersRes.error.message);

  const orders = ordersRes.data ?? [];
  const revenueOrders = orders.filter((o) =>
    REVENUE_STATUSES.includes(o.status),
  );
  const totalRevenue = revenueOrders.reduce((sum, o) => sum + o.total_amount, 0);

  // Grafik penjualan harian (7 tanggal terakhir yang ada transaksi / 7 hari terakhir)
  const dayMap = new Map<string, { revenue: number; transactions: number }>();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayMap.set(key, { revenue: 0, transactions: 0 });
  }
  for (const order of revenueOrders) {
    const key = order.created_at.slice(0, 10);
    const bucket = dayMap.get(key);
    if (bucket) {
      bucket.revenue += order.total_amount;
      bucket.transactions += 1;
    }
  }
  const salesSeries: SalesSeriesPoint[] = Array.from(dayMap.entries()).map(
    ([dateKey, val]) => ({
      label: dateKey.slice(5),
      revenue: val.revenue,
      transactions: val.transactions,
    }),
  );

  // Produk terlaris
  const topMap = new Map<string, TopProductItem>();
  for (const row of itemsRes.data ?? []) {
    const key = `${row.product_name_snapshot}::${row.variant_label_snapshot}`;
    const existing = topMap.get(key);
    if (existing) {
      existing.quantitySold += row.quantity;
      existing.revenue += row.line_total;
    } else {
      topMap.set(key, {
        productName: row.product_name_snapshot,
        variantLabel: row.variant_label_snapshot,
        quantitySold: row.quantity,
        revenue: row.line_total,
      });
    }
  }
  const topProducts = Array.from(topMap.values())
    .sort((a, b) => b.quantitySold - a.quantitySold)
    .slice(0, 5);

  const recentOrders = orders.slice(0, 6).map((order) => {
    const snap = (order.shipping_address_snapshot ?? {}) as Record<
      string,
      unknown
    >;
    return {
      id: order.id,
      orderNumber: order.order_number,
      customerName: String(snap.full_name ?? "Pelanggan"),
      totalAmount: order.total_amount,
      status: order.status,
      createdAt: order.created_at,
    };
  });

  const lowStockItems = (
    (variantsRes.data ?? []) as unknown as {
      id: string;
      label: string;
      stock: number;
      products: { name: string } | null;
    }[]
  ).map((v) => ({
    variantId: v.id,
    productName: v.products?.name ?? "Produk",
    variantLabel: v.label,
    stock: v.stock,
  }));

  return {
    totalRevenue,
    totalOrders: orders.length,
    totalProducts: productsCountRes.count ?? 0,
    totalCustomers: customersCountRes.count ?? 0,
    salesSeries,
    recentOrders,
    topProducts,
    lowStockItems,
  };
}

/** Mengambil laporan penjualan harian & bulanan berdasarkan rentang tanggal. */
export async function fetchSalesReport({
  from,
  to,
}: {
  from: string;
  to: string;
}): Promise<SalesReportData> {
  const supabase = createClient();
  const fromIso = `${from}T00:00:00.000Z`;
  const toIso = `${to}T23:59:59.999Z`;

  const [ordersRes, itemsRes] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "order_number, total_amount, status, created_at, shipping_address_snapshot",
      )
      .in("status", REVENUE_STATUSES)
      .gte("created_at", fromIso)
      .lte("created_at", toIso)
      .order("created_at", { ascending: false }),
    supabase
      .from("order_items")
      .select(
        "product_name_snapshot, variant_label_snapshot, quantity, line_total, orders!inner(status, created_at)",
      )
      .in("orders.status", REVENUE_STATUSES)
      .gte("orders.created_at", fromIso)
      .lte("orders.created_at", toIso),
  ]);

  if (ordersRes.error) throw new Error(ordersRes.error.message);
  if (itemsRes.error) throw new Error(itemsRes.error.message);

  const orders = ordersRes.data ?? [];
  const totalRevenue = orders.reduce((sum, o) => sum + o.total_amount, 0);

  const dailyMap = new Map<string, { revenue: number; transactions: number }>();
  const monthlyMap = new Map<string, { revenue: number; transactions: number }>();

  for (const order of orders) {
    const dayKey = order.created_at.slice(0, 10);
    const monthKey = order.created_at.slice(0, 7);

    const d = dailyMap.get(dayKey) ?? { revenue: 0, transactions: 0 };
    d.revenue += order.total_amount;
    d.transactions += 1;
    dailyMap.set(dayKey, d);

    const m = monthlyMap.get(monthKey) ?? { revenue: 0, transactions: 0 };
    m.revenue += order.total_amount;
    m.transactions += 1;
    monthlyMap.set(monthKey, m);
  }

  const daily = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, v]) => ({ label, ...v }));

  const monthly = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, v]) => ({ label, ...v }));

  const topMap = new Map<string, TopProductItem>();
  for (const row of itemsRes.data ?? []) {
    const key = `${row.product_name_snapshot}::${row.variant_label_snapshot}`;
    const existing = topMap.get(key);
    if (existing) {
      existing.quantitySold += row.quantity;
      existing.revenue += row.line_total;
    } else {
      topMap.set(key, {
        productName: row.product_name_snapshot,
        variantLabel: row.variant_label_snapshot,
        quantitySold: row.quantity,
        revenue: row.line_total,
      });
    }
  }

  const topProducts = Array.from(topMap.values()).sort(
    (a, b) => b.quantitySold - a.quantitySold,
  );

  const transactions = orders.map((order) => {
    const snap = (order.shipping_address_snapshot ?? {}) as Record<
      string,
      unknown
    >;
    return {
      orderNumber: order.order_number,
      createdAt: order.created_at,
      customerName: String(snap.full_name ?? "Pelanggan"),
      status: order.status,
      totalAmount: order.total_amount,
    };
  });

  return {
    totalRevenue,
    transactionCount: orders.length,
    daily,
    monthly,
    topProducts,
    transactions,
  };
}
