import { NextResponse } from "next/server";
import { z } from "zod";

import {
  createMidtransSnapTransaction,
  isMidtransConfigured,
} from "@/lib/payments/midtrans";
import { createClient } from "@/lib/supabase/server";

const requestSchema = z.object({
  orderId: z.uuid(),
});

/**
 * Membuat Midtrans Snap token di sisi server.
 * Nominal SELALU diambil dari database (orders.total_amount), tidak pernah dari frontend.
 */
export async function POST(request: Request) {
  if (!isMidtransConfigured()) {
    return NextResponse.json(
      {
        error:
          "Pembayaran Midtrans belum diaktifkan di server. Silakan gunakan Transfer Bank Manual atau lengkapi MIDTRANS_SERVER_KEY.",
      },
      { status: 503 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "ID pesanan tidak valid" },
      { status: 400 },
    );
  }

  const { data: order, error } = await supabase
    .from("orders")
    .select("id, order_number, total_amount, shipping_address_snapshot")
    .eq("id", parsed.data.orderId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !order) {
    return NextResponse.json(
      { error: "Pesanan tidak ditemukan" },
      { status: 404 },
    );
  }

  const address = (order.shipping_address_snapshot ?? {}) as Record<
    string,
    unknown
  >;

  try {
    const snap = await createMidtransSnapTransaction({
      orderNumber: order.order_number,
      grossAmount: order.total_amount,
      customerName: String(address.full_name ?? user.email ?? "Pelanggan"),
      customerEmail: user.email,
      customerPhone: address.phone ? String(address.phone) : undefined,
    });

    return NextResponse.json({
      token: snap.token,
      redirectUrl: snap.redirect_url,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal membuat transaksi Midtrans.",
      },
      { status: 502 },
    );
  }
}
