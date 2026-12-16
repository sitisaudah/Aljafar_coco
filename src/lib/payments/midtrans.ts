import "server-only";

import { createHash } from "node:crypto";

/**
 * Helper server-only untuk integrasi Midtrans Snap & verifikasi webhook.
 * MIDTRANS_SERVER_KEY hanya dibaca di server dan TIDAK PERNAH dikirim ke browser.
 */

export function isMidtransConfigured(): boolean {
  return Boolean(process.env.MIDTRANS_SERVER_KEY);
}

function getMidtransSnapBaseUrl(): string {
  return process.env.MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com/snap/v1"
    : "https://app.sandbox.midtrans.com/snap/v1";
}

export interface CreateSnapTransactionInput {
  orderNumber: string;
  grossAmount: number;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
}

export interface SnapTransactionResponse {
  token: string;
  redirect_url: string;
}

export async function createMidtransSnapTransaction(
  input: CreateSnapTransactionInput,
): Promise<SnapTransactionResponse> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    throw new Error(
      "Midtrans belum dikonfigurasi. Isi MIDTRANS_SERVER_KEY di environment server.",
    );
  }

  const authHeader = Buffer.from(`${serverKey}:`).toString("base64");
  const response = await fetch(`${getMidtransSnapBaseUrl()}/transactions`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Basic ${authHeader}`,
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: input.orderNumber,
        gross_amount: input.grossAmount,
      },
      customer_details: {
        first_name: input.customerName,
        email: input.customerEmail,
        phone: input.customerPhone,
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Midtrans error (${response.status}): ${body}`);
  }

  return (await response.json()) as SnapTransactionResponse;
}

/** Verifikasi signature SHA-512 webhook Midtrans di sisi backend. */
export function verifyMidtransSignature({
  orderId,
  statusCode,
  grossAmount,
  signatureKey,
}: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return false;

  const expected = createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest("hex");

  return expected === signatureKey;
}
