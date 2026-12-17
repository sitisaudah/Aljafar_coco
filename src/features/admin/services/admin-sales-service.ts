import { createClient } from "@/lib/supabase/client";
import { createSignedStorageUrl, STORAGE_BUCKETS } from "@/lib/supabase/storage";
import type {
  OrderStatus,
  PaymentStatus,
  ShipmentStatus,
} from "@/types/database.types";

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  notes: string | null;
  shippingAddressText: string;
  createdAt: string;
  paymentId: string | null;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  shipmentId: string | null;
  shipmentStatus: ShipmentStatus;
  courier: string | null;
  service: string | null;
  trackingNumber: string | null;
  items: {
    id: string;
    productName: string;
    variantLabel: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
}

export interface AdminPaymentRow {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  method: string;
  amount: number;
  status: PaymentStatus;
  proofStoragePath: string | null;
  paidAt: string | null;
  verifiedAt: string | null;
  notes: string | null;
  createdAt: string;
}

export interface AdminCustomerRow {
  id: string;
  fullName: string;
  phone: string | null;
  role: "customer" | "admin";
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

export async function fetchAdminOrders(): Promise<AdminOrderRow[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      id,
      order_number,
      user_id,
      status,
      subtotal,
      shipping_cost,
      total_amount,
      notes,
      shipping_address_snapshot,
      created_at,
      payments ( id, status, method ),
      shipments ( id, status, courier, service, tracking_number ),
      order_items ( id, product_name_snapshot, variant_label_snapshot, unit_price_snapshot, quantity, line_total )
    `,
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) throw new Error(error.message);

  interface RawOrder {
    id: string;
    order_number: string;
    user_id: string;
    status: OrderStatus;
    subtotal: number;
    shipping_cost: number;
    total_amount: number;
    notes: string | null;
    shipping_address_snapshot: Record<string, unknown> | null;
    created_at: string;
    payments: { id: string; status: PaymentStatus; method: string } | null;
    shipments: {
      id: string;
      status: ShipmentStatus;
      courier: string | null;
      service: string | null;
      tracking_number: string | null;
    } | null;
    order_items: {
      id: string;
      product_name_snapshot: string;
      variant_label_snapshot: string;
      unit_price_snapshot: number;
      quantity: number;
      line_total: number;
    }[];
  }

  return ((data ?? []) as unknown as RawOrder[]).map((row) => {
    const snap = row.shipping_address_snapshot ?? {};
    const addressParts = [
      snap.address_line,
      snap.district,
      snap.city,
      snap.province,
      snap.postal_code,
    ]
      .filter(Boolean)
      .join(", ");

    return {
      id: row.id,
      orderNumber: row.order_number,
      userId: row.user_id,
      customerName: String(snap.full_name ?? "Pelanggan"),
      customerPhone: String(snap.phone ?? "-"),
      status: row.status,
      subtotal: row.subtotal,
      shippingCost: row.shipping_cost,
      totalAmount: row.total_amount,
      notes: row.notes,
      shippingAddressText: addressParts || "-",
      createdAt: row.created_at,
      paymentId: row.payments?.id ?? null,
      paymentStatus: row.payments?.status ?? "pending",
      paymentMethod: row.payments?.method ?? "bank_transfer",
      shipmentId: row.shipments?.id ?? null,
      shipmentStatus: row.shipments?.status ?? "pending",
      courier: row.shipments?.courier ?? null,
      service: row.shipments?.service ?? null,
      trackingNumber: row.shipments?.tracking_number ?? null,
      items: (row.order_items ?? []).map((item) => ({
        id: item.id,
        productName: item.product_name_snapshot,
        variantLabel: item.variant_label_snapshot,
        unitPrice: item.unit_price_snapshot,
        quantity: item.quantity,
        lineTotal: item.line_total,
      })),
    };
  });
}

export async function updateAdminOrderAndShipment({
  orderId,
  orderStatus,
  shipmentStatus,
  courier,
  service,
  trackingNumber,
}: {
  orderId: string;
  orderStatus: OrderStatus;
  shipmentStatus: ShipmentStatus;
  courier?: string;
  service?: string;
  trackingNumber?: string;
}): Promise<void> {
  const supabase = createClient();

  const { error: orderError } = await supabase
    .from("orders")
    .update({ status: orderStatus })
    .eq("id", orderId);
  if (orderError) throw new Error(orderError.message);

  const shipmentPayload: {
    status: ShipmentStatus;
    courier: string | null;
    service: string | null;
    tracking_number: string | null;
    shipped_at?: string;
    delivered_at?: string;
  } = {
    status: shipmentStatus,
    courier: courier?.trim() || null,
    service: service?.trim() || null,
    tracking_number: trackingNumber?.trim() || null,
  };

  if (shipmentStatus === "shipped") {
    shipmentPayload.shipped_at = new Date().toISOString();
  }
  if (shipmentStatus === "delivered") {
    shipmentPayload.delivered_at = new Date().toISOString();
  }

  const { error: shipmentError } = await supabase
    .from("shipments")
    .update(shipmentPayload)
    .eq("order_id", orderId);
  if (shipmentError) throw new Error(shipmentError.message);
}

export async function fetchAdminPayments(): Promise<AdminPaymentRow[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("payments")
    .select(
      `
      id,
      order_id,
      method,
      amount,
      status,
      proof_storage_path,
      paid_at,
      verified_at,
      notes,
      created_at,
      orders ( order_number, shipping_address_snapshot )
    `,
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) throw new Error(error.message);

  return (
    (data ?? []) as unknown as {
      id: string;
      order_id: string;
      method: string;
      amount: number;
      status: PaymentStatus;
      proof_storage_path: string | null;
      paid_at: string | null;
      verified_at: string | null;
      notes: string | null;
      created_at: string;
      orders: {
        order_number: string;
        shipping_address_snapshot: Record<string, unknown> | null;
      } | null;
    }[]
  ).map((row) => ({
    id: row.id,
    orderId: row.order_id,
    orderNumber: row.orders?.order_number ?? "-",
    customerName: String(
      row.orders?.shipping_address_snapshot?.full_name ?? "Pelanggan",
    ),
    method: row.method,
    amount: row.amount,
    status: row.status,
    proofStoragePath: row.proof_storage_path,
    paidAt: row.paid_at,
    verifiedAt: row.verified_at,
    notes: row.notes,
    createdAt: row.created_at,
  }));
}

export async function getAdminPaymentProofUrl(
  storagePath: string,
): Promise<string> {
  return createSignedStorageUrl(STORAGE_BUCKETS.paymentProofs, storagePath, 600);
}

export async function verifyAdminPayment({
  paymentId,
  decision,
  notes,
}: {
  paymentId: string;
  decision: "paid" | "rejected";
  notes?: string;
}): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.rpc("admin_verify_payment", {
    p_payment_id: paymentId,
    p_decision: decision,
    p_notes: notes?.trim() || null,
  });
  if (error) throw new Error(error.message);
}

export async function fetchAdminCustomers(): Promise<AdminCustomerRow[]> {
  const supabase = createClient();
  const [profilesRes, ordersRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, phone, role, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("user_id, total_amount, status"),
  ]);

  if (profilesRes.error) throw new Error(profilesRes.error.message);

  const statsMap = new Map<string, { count: number; spent: number }>();
  for (const order of ordersRes.data ?? []) {
    const entry = statsMap.get(order.user_id) ?? { count: 0, spent: 0 };
    entry.count += 1;
    if (["paid", "processing", "shipped", "completed"].includes(order.status)) {
      entry.spent += order.total_amount;
    }
    statsMap.set(order.user_id, entry);
  }

  return (profilesRes.data ?? []).map((p) => {
    const stat = statsMap.get(p.id) ?? { count: 0, spent: 0 };
    return {
      id: p.id,
      fullName: p.full_name || "Pelanggan Tanpa Nama",
      phone: p.phone,
      role: p.role,
      createdAt: p.created_at,
      orderCount: stat.count,
      totalSpent: stat.spent,
    };
  });
}

export async function fetchAdminCustomerOrders(userId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("id, order_number, status, total_amount, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}
