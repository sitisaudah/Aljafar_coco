import { z } from "zod";

export const loginSchema = z.object({
  email: z.email({ message: "Format email tidak valid" }),
  password: z.string().min(6, { message: "Kata sandi minimal 6 karakter" }),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, { message: "Nama lengkap minimal 2 karakter" })
      .max(100, { message: "Nama lengkap maksimal 100 karakter" }),
    phone: z
      .string()
      .trim()
      .regex(/^(\+62|62|0)8[0-9]{7,12}$/, {
        message: "Nomor WhatsApp tidak valid (contoh: 081234567890)",
      })
      .optional()
      .or(z.literal("")),
    email: z.email({ message: "Format email tidak valid" }),
    password: z
      .string()
      .min(8, { message: "Kata sandi minimal 8 karakter" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi kata sandi tidak cocok",
  });

export const forgotPasswordSchema = z.object({
  email: z.email({ message: "Format email tidak valid" }),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: "Kata sandi baru minimal 8 karakter" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi kata sandi tidak cocok",
  });

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { message: "Nama lengkap minimal 2 karakter" })
    .max(100, { message: "Nama lengkap maksimal 100 karakter" }),
  phone: z
    .string()
    .trim()
    .regex(/^(\+62|62|0)8[0-9]{7,12}$/, {
      message: "Nomor WhatsApp tidak valid (contoh: 081234567890)",
    })
    .optional()
    .or(z.literal("")),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
