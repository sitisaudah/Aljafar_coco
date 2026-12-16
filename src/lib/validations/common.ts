import { z } from "zod";

/** Skema validasi umum yang dapat dipakai ulang oleh skema fitur. */
export const idSchema = z.uuid({ message: "ID tidak valid" });

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^(\+62|62|0)8[0-9]{7,12}$/, {
    message: "Nomor HP tidak valid (contoh: 081234567890)",
  });

export const priceSchema = z
  .number({ message: "Harga harus berupa angka" })
  .int()
  .nonnegative({ message: "Harga tidak boleh negatif" });
