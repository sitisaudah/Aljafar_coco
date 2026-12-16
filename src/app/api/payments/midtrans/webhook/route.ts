import { NextResponse } from "next/server";
import { z } from "zod";

import {
  isMidtransConfigured,
  verifyMidtransSignature,
} from "@/lib/payments/midtrans";

const notificationSchema = z.object({
  order_id: z.string(),
  status_code: z.string(),
  gross_amount: z.string(),
  signature_key: z.string(),
  transaction_status: z.string(),
  fraud_status: z.string().optional(),
});

/**
 * Endpoint webhook Midtrans untuk verifikasi status pembayaran di sisi backend.
 * Memverifikasi SHA-512 signature sebelum memproses pembaruan status.
 */
export async function POST(request: Request) {
  if (!isMidtransConfigured()) {
    return NextResponse.json(
      { error: "Midtrans webhook belum dikonfigurasi" },
      { status: 503 },
    );
  }

  const parsed = notificationSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
  }

  const isValid = verifyMidtransSignature({
    orderId: parsed.data.order_id,
    statusCode: parsed.data.status_code,
    grossAmount: parsed.data.gross_amount,
    signatureKey: parsed.data.signature_key,
  });

  if (!isValid) {
    return NextResponse.json({ error: "Signature tidak valid" }, { status: 401 });
  }

  // Siap dihubungkan dengan service role / edge function untuk update status payment & order
  return NextResponse.json({
    received: true,
    orderId: parsed.data.order_id,
    transactionStatus: parsed.data.transaction_status,
  });
}
