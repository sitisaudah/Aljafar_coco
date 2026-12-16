import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import {
  createSignedStorageUrl,
  STORAGE_BUCKETS,
  uploadToStorage,
} from "@/lib/supabase/storage";
import type { CheckoutInput } from "@/lib/validations/checkout";
import type {
  Database,
  Json,
  OrderStatus,
  PaymentStatus,
  ShipmentStatus,
} from "@/types/database.types";

export interface ShippingAddressSnapshot {
  full_name: string;
  phone: string;
  address_line: string;
  province: string;
  city: string;
  district: string;
  postal_code: string;
}

export interface OrderListItem {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  createdAt: string;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  shipmentStatus: ShipmentStatus;
  trackingNumber: string | null;
}

export interface OrderItemSnapshot {
  id: string;
  productId: string | null;
  productVariantId: string | null;
  productName: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderDetail {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  totalAmount: number;
  notes: string | null;
  shippingAddress: ShippingAddressSnapshot;
  createdAt: string;
  items: OrderItemSnapshot[];
  payment: {
    id: string;
    method: string;
    amount: number;
    status: PaymentStatus;
    proofStoragePath: string | null;
    proofSignedUrl: string | null;
    paidAt: string | null;
    verifiedAt: string | null;
    notes: string | null;
    midtransRedirectUrl: string | null;
  } | null;
  shipment: {
    id: string;
    courier: string | null;
    service: string | null;
    trackingNumber: string | null;
    status: ShipmentStatus;
    shippedAt: string | null;
    deliveredAt: string | null;
  } | null;
}

export interface CreateOrderResult {
  orderId: string;
  orderNumber: string;
  totalAmount: number;
  status: OrderStatus;
}

interface RawOrderListRow {
  id: string;
  order_number: string;
  status: OrderStatus;
  subtotal: number;
  shipping_cost: number;
  total_amount: number;
  created_at: string;
  payments: { status: PaymentStatus; method: string } | null;
  shipments: { status: ShipmentStatus; tracking_number: string | null } | null;
}

interface RawOrderDetailRow {
  id: string;
  order_number: string;
  status: OrderStatus;
  subtotal: number;
  shipping_cost: number;
  discount_amount: number;
  total_amount: number;
  notes: string | null;
  shipping_address_snapshot: Json;
  created_at: string;
  order_items: Database["public"]["Tables"]["order_items"]["Row"][];
  payments: Database["public"]["Tables"]["payments"]["Row"] | null;
  shipments: Database["public"]["Tables"]["shipments"]["Row"] | null;
}

/** Memproses checkout secara atomik melalui fungsi PostgreSQL create_order_from_cart. */
export async function createOrderFromCart({
  input,
  idempotencyKey,
  shippingCost = 0,
}: {
  input: CheckoutInput;
  idempotencyKey: string;
  shippingCost?: number;
}): Promise<CreateOrderResult> {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase belum dikonfigurasi.");
  }

  const supabase = createClient();
  const shippingAddress: ShippingAddressSnapshot = {
    full_name: input.fullName,
    phone: input.phone,
    address_line: input.addressLine,
    province: input.province,
    city: input.city,
    district: input.district,
    postal_code: input.postalCode,
  };

  const { data, error } = await supabase.rpc("create_order_from_cart", {
    p_idempotency_key: idempotencyKey,
    p_shipping_address: shippingAddress as unknown as Json,
    p_payment_method: input.paymentMethod,
    p_shipping_cost: shippingCost,
    p_notes: input.notes || null,
  });

  if (error) {
    throw new Error(error.message);
  }

  const row = data?.[0];
  if (!row) {
    throw new Error("Gagal membuat pesanan. Silakan coba lagi.");
  }

  return {
    orderId: row.order_id,
    orderNumber: row.order_number,
    totalAmount: row.total_amount,
    status: row.status,
  };
}

/** Mengambil riwayat pesanan milik user yang sedang login (dibatasi RLS). */
export async function fetchOwnOrders(limit = 30): Promise<OrderListItem[]> {
  if (!isSupabaseConfigured) return [];

  const supabase = createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      id,
      order_number,
      status,
      subtotal,
      shipping_cost,
      total_amount,
      created_at,
      payments ( status, method ),
      shipments ( status, tracking_number )
    `,
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as unknown as RawOrderListRow[]).map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    subtotal: row.subtotal,
    shippingCost: row.shipping_cost,
    totalAmount: row.total_amount,
    createdAt: row.created_at,
    paymentStatus: row.payments?.status ?? "pending",
    paymentMethod: row.payments?.method ?? "bank_transfer",
    shipmentStatus: row.shipments?.status ?? "pending",
    trackingNumber: row.shipments?.tracking_number ?? null,
  }));
}

/** Mengambil detail lengkap 1 pesanan milik user yang sedang login. */
export async function fetchOwnOrderDetail(
  orderId: string,
): Promise<OrderDetail | null> {
  if (!isSupabaseConfigured) return null;

  const supabase = createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      id,
      order_number,
      status,
      subtotal,
      shipping_cost,
      discount_amount,
      total_amount,
      notes,
      shipping_address_snapshot,
      created_at,
      order_items (
        id,
        order_id,
        product_id,
        product_variant_id,
        product_name_snapshot,
        variant_label_snapshot,
        unit_price_snapshot,
        quantity,
        line_total,
        created_at,
        updated_at
      ),
      payments ( * ),
      shipments ( * )
    `,
    )
    .eq("id", orderId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) return null;

  const row = data as unknown as RawOrderDetailRow;
  let proofSignedUrl: string | null = null;

  if (row.payments?.proof_storage_path) {
    try {
      proofSignedUrl = await createSignedStorageUrl(
        STORAGE_BUCKETS.paymentProofs,
        row.payments.proof_storage_path,
        600,
      );
    } catch {
      proofSignedUrl = null;
    }
  }

  const addressObj = (row.shipping_address_snapshot ?? {}) as Record<
    string,
    unknown
  >;

  return {
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    subtotal: row.subtotal,
    shippingCost: row.shipping_cost,
    discountAmount: row.discount_amount,
    totalAmount: row.total_amount,
    notes: row.notes,
    shippingAddress: {
      full_name: String(addressObj.full_name ?? ""),
      phone: String(addressObj.phone ?? ""),
      address_line: String(addressObj.address_line ?? ""),
      province: String(addressObj.province ?? ""),
      city: String(addressObj.city ?? ""),
      district: String(addressObj.district ?? ""),
      postal_code: String(addressObj.postal_code ?? ""),
    },
    createdAt: row.created_at,
    items: (row.order_items ?? []).map((item) => ({
      id: item.id,
      productId: item.product_id,
      productVariantId: item.product_variant_id,
      productName: item.product_name_snapshot,
      variantLabel: item.variant_label_snapshot,
      unitPrice: item.unit_price_snapshot,
      quantity: item.quantity,
      lineTotal: item.line_total,
    })),
    payment: row.payments
      ? {
          id: row.payments.id,
          method: row.payments.method,
          amount: row.payments.amount,
          status: row.payments.status,
          proofStoragePath: row.payments.proof_storage_path,
          proofSignedUrl,
          paidAt: row.payments.paid_at,
          verifiedAt: row.payments.verified_at,
          notes: row.payments.notes,
          midtransRedirectUrl: row.payments.midtrans_redirect_url,
        }
      : null,
    shipment: row.shipments
      ? {
          id: row.shipments.id,
          courier: row.shipments.courier,
          service: row.shipments.service,
          trackingNumber: row.shipments.tracking_number,
          status: row.shipments.status,
          shippedAt: row.shipments.shipped_at,
          deliveredAt: row.shipments.delivered_at,
        }
      : null,
  };
}

/**
 * Mengunggah bukti transfer ke bucket PRIVATE `payment-proofs/{userId}/...`
 * lalu memanggil RPC `submit_payment_proof` untuk mengubah status ke `awaiting_verification`.
 * Status TIDAK PERNAH berubah menjadi `paid` dari sisi pelanggan.
 */
export async function uploadAndSubmitPaymentProof({
  orderId,
  file,
}: {
  orderId: string;
  file: File;
}): Promise<PaymentStatus> {
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Silakan masuk terlebih dahulu.");
  }

  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error("Ukuran file maksimal 5 MB.");
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Format file harus JPG, PNG, WebP, atau PDF.");
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const storagePath = `${user.id}/${orderId}-${Date.now()}.${ext}`;

  await uploadToStorage({
    bucket: STORAGE_BUCKETS.paymentProofs,
    path: storagePath,
    file,
    upsert: true,
  });

  const { data, error } = await supabase.rpc("submit_payment_proof", {
    p_order_id: orderId,
    p_proof_storage_path: storagePath,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? "awaiting_verification";
}
