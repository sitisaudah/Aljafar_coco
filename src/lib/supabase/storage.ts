import { createClient } from "@/lib/supabase/client";

export const STORAGE_BUCKETS = {
  productImages: "product-images",
  articleImages: "article-images",
  reviewImages: "review-images",
  paymentProofs: "payment-proofs",
} as const;

export type StorageBucketName =
  (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];

/**
 * Menghasilkan URL publik untuk bucket public (product-images, article-images, review-images).
 * Jangan gunakan untuk bucket private seperti payment-proofs.
 */
export function getPublicStorageUrl(
  bucket: Exclude<StorageBucketName, "payment-proofs">,
  path: string,
): string {
  const supabase = createClient();
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Membuat signed URL sementara untuk file di bucket private (mis. payment-proofs).
 */
export async function createSignedStorageUrl(
  bucket: StorageBucketName,
  path: string,
  expiresInSeconds = 300,
): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message ?? "Gagal membuat tautan file.");
  }

  return data.signedUrl;
}

/**
 * Mengunggah file ke bucket Supabase Storage.
 * Untuk review-images & payment-proofs, path wajib diawali `{userId}/...` sesuai kebijakan RLS.
 */
export async function uploadToStorage({
  bucket,
  path,
  file,
  upsert = false,
}: {
  bucket: StorageBucketName;
  path: string;
  file: File;
  upsert?: boolean;
}): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { upsert, cacheControl: "3600" });

  if (error || !data?.path) {
    throw new Error(error?.message ?? "Gagal mengunggah file ke Storage.");
  }

  return data.path;
}
