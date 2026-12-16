import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import {
  getPublicStorageUrl,
  STORAGE_BUCKETS,
  uploadToStorage,
} from "@/lib/supabase/storage";

export interface ProductReviewItem {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  imageUrls: string[];
  isPublished: boolean;
  createdAt: string;
}

export interface EligibleReviewOrder {
  orderId: string;
  orderNumber: string;
}

interface RawReviewRow {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  comment: string;
  image_paths: string[];
  is_published: boolean;
  created_at: string;
  profiles: { full_name: string } | null;
}

/** Mengambil ulasan produk (yang sudah dipublikasikan + milik user yang login). */
export async function fetchProductReviews(
  productId: string,
): Promise<ProductReviewItem[]> {
  if (!isSupabaseConfigured || !productId) return [];

  const supabase = createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(
      `
      id,
      product_id,
      user_id,
      rating,
      comment,
      image_paths,
      is_published,
      created_at,
      profiles ( full_name )
    `,
    )
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as unknown as RawReviewRow[]).map((row) => ({
    id: row.id,
    productId: row.product_id,
    userId: row.user_id,
    authorName: row.profiles?.full_name?.trim() || "Pelanggan Aljafar Coco",
    rating: row.rating,
    comment: row.comment,
    imageUrls: (row.image_paths ?? []).map((path) =>
      getPublicStorageUrl(STORAGE_BUCKETS.reviewImages, path),
    ),
    isPublished: row.is_published,
    createdAt: row.created_at,
  }));
}

/**
 * Mengecek pesanan berstatus `completed` milik user yang memuat `productId`
 * dan belum pernah diberi ulasan.
 */
export async function fetchEligibleReviewOrders(
  productId: string,
): Promise<EligibleReviewOrder[]> {
  if (!isSupabaseConfigured || !productId) return [];

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select("id, order_number, order_items!inner(product_id)")
    .eq("user_id", user.id)
    .eq("status", "completed")
    .eq("order_items.product_id", productId);

  if (ordersError || !orders || orders.length === 0) {
    return [];
  }

  const { data: existingReviews } = await supabase
    .from("reviews")
    .select("order_id")
    .eq("user_id", user.id)
    .eq("product_id", productId);

  const reviewedOrderIds = new Set(
    (existingReviews ?? [])
      .map((item) => item.order_id)
      .filter((id): id is string => Boolean(id)),
  );

  return orders
    .filter((order) => !reviewedOrderIds.has(order.id))
    .map((order) => ({
      orderId: order.id,
      orderNumber: order.order_number,
    }));
}

/** Mengirim ulasan baru (beserta unggah gambar opsional ke bucket `review-images`). */
export async function createProductReview({
  productId,
  orderId,
  rating,
  comment,
  imageFile,
}: {
  productId: string;
  orderId: string;
  rating: number;
  comment: string;
  imageFile?: File | null;
}): Promise<void> {
  if (rating < 1 || rating > 5) {
    throw new Error("Rating harus antara 1 sampai 5 bintang.");
  }

  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Silakan masuk terlebih dahulu.");
  }

  const imagePaths: string[] = [];

  if (imageFile) {
    const maxBytes = 3 * 1024 * 1024;
    if (imageFile.size > maxBytes) {
      throw new Error("Ukuran foto ulasan maksimal 3 MB.");
    }
    const ext = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const storagePath = `${user.id}/${productId}-${Date.now()}.${ext}`;
    await uploadToStorage({
      bucket: STORAGE_BUCKETS.reviewImages,
      path: storagePath,
      file: imageFile,
    });
    imagePaths.push(storagePath);
  }

  const { error } = await supabase.from("reviews").insert({
    product_id: productId,
    user_id: user.id,
    order_id: orderId,
    rating,
    comment: comment.trim(),
    image_paths: imagePaths,
    is_published: false,
  });

  if (error) {
    throw new Error(error.message);
  }
}
