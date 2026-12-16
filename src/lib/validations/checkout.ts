import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { message: "Nama lengkap minimal 2 karakter" })
    .max(100, { message: "Nama lengkap maksimal 100 karakter" }),
  phone: z
    .string()
    .trim()
    .regex(/^(\+62|62|0)8[0-9]{7,12}$/, {
      message: "Nomor telepon tidak valid (contoh: 081234567890)",
    }),
  addressLine: z
    .string()
    .trim()
    .min(8, { message: "Alamat lengkap minimal 8 karakter" })
    .max(300, { message: "Alamat maksimal 300 karakter" }),
  province: z
    .string()
    .trim()
    .min(2, { message: "Provinsi wajib diisi" }),
  city: z
    .string()
    .trim()
    .min(2, { message: "Kota/Kabupaten wajib diisi" }),
  district: z
    .string()
    .trim()
    .min(2, { message: "Kecamatan wajib diisi" }),
  postalCode: z
    .string()
    .trim()
    .regex(/^[0-9]{5}$/, { message: "Kode pos harus 5 digit angka" }),
  notes: z.string().trim().max(300).optional().or(z.literal("")),
  paymentMethod: z.enum(["bank_transfer", "midtrans"]),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
