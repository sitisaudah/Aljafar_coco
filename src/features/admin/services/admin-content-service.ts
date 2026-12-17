import { createClient } from "@/lib/supabase/client";
import {
  getPublicStorageUrl,
  STORAGE_BUCKETS,
  uploadToStorage,
} from "@/lib/supabase/storage";
import { slugify } from "@/lib/utils/format";
import type { Json } from "@/types/database.types";

export interface AdminReviewRow {
  id: string;
  productName: string;
  authorName: string;
  rating: number;
  comment: string;
  imageUrls: string[];
  isPublished: boolean;
  createdAt: string;
}

export interface AdminArticleRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  coverImagePath: string | null;
  coverImageUrl: string | null;
  bodyText: string;
  readingMinutes: number;
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
}

export async function fetchAdminReviews(): Promise<AdminReviewRow[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(
      "id, rating, comment, image_paths, is_published, created_at, products ( name ), profiles ( full_name )",
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (
    (data ?? []) as unknown as {
      id: string;
      rating: number;
      comment: string;
      image_paths: string[];
      is_published: boolean;
      created_at: string;
      products: { name: string } | null;
      profiles: { full_name: string } | null;
    }[]
  ).map((row) => ({
    id: row.id,
    productName: row.products?.name ?? "Produk",
    authorName: row.profiles?.full_name || "Pelanggan",
    rating: row.rating,
    comment: row.comment,
    imageUrls: (row.image_paths ?? []).map((path) =>
      getPublicStorageUrl(STORAGE_BUCKETS.reviewImages, path),
    ),
    isPublished: row.is_published,
    createdAt: row.created_at,
  }));
}

export async function setAdminReviewPublished({
  reviewId,
  isPublished,
}: {
  reviewId: string;
  isPublished: boolean;
}): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("reviews")
    .update({ is_published: isPublished })
    .eq("id", reviewId);
  if (error) throw new Error(error.message);
}

export async function deleteAdminReview(reviewId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("reviews").delete().eq("id", reviewId);
  if (error) throw new Error(error.message);
}

function extractBodyText(content: Json): string {
  if (Array.isArray(content)) {
    return content
      .map((section) => {
        if (section && typeof section === "object" && "paragraphs" in section) {
          const paragraphs = (section as { paragraphs?: unknown }).paragraphs;
          if (Array.isArray(paragraphs)) {
            return paragraphs.map(String).join("\n\n");
          }
        }
        return "";
      })
      .filter(Boolean)
      .join("\n\n");
  }
  return typeof content === "string" ? content : "";
}

export async function fetchAdminArticles(): Promise<AdminArticleRow[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("articles")
    .select(
      "id, title, slug, excerpt, category, cover_image_path, content, reading_minutes, is_published, published_at, created_at",
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    category: row.category,
    coverImagePath: row.cover_image_path,
    coverImageUrl: row.cover_image_path
      ? row.cover_image_path.startsWith("/") ||
        row.cover_image_path.startsWith("http")
        ? row.cover_image_path
        : getPublicStorageUrl(STORAGE_BUCKETS.articleImages, row.cover_image_path)
      : null,
    bodyText: extractBodyText(row.content),
    readingMinutes: row.reading_minutes,
    isPublished: row.is_published,
    publishedAt: row.published_at,
    createdAt: row.created_at,
  }));
}

export async function saveAdminArticle({
  id,
  title,
  excerpt,
  category,
  bodyText,
  readingMinutes,
  isPublished,
  thumbnailFile,
  existingCoverPath,
}: {
  id?: string;
  title: string;
  excerpt: string;
  category: string;
  bodyText: string;
  readingMinutes: number;
  isPublished: boolean;
  thumbnailFile?: File | null;
  existingCoverPath?: string | null;
}): Promise<void> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let coverPath = existingCoverPath ?? null;
  if (thumbnailFile) {
    const ext = thumbnailFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${slugify(title)}-${Date.now()}.${ext}`;
    await uploadToStorage({
      bucket: STORAGE_BUCKETS.articleImages,
      path,
      file: thumbnailFile,
    });
    coverPath = path;
  }

  const paragraphs = bodyText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const payload = {
    author_id: user?.id ?? null,
    title: title.trim(),
    slug: slugify(title),
    excerpt: excerpt.trim(),
    category: category.trim() || "Edukasi VCO",
    cover_image_path: coverPath,
    content: [{ paragraphs }] as unknown as Json,
    reading_minutes: Math.max(1, readingMinutes),
    is_published: isPublished,
    published_at: isPublished ? new Date().toISOString() : null,
  };

  if (id) {
    const { error } = await supabase
      .from("articles")
      .update(payload)
      .eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await supabase.from("articles").insert(payload);
  if (error) throw new Error(error.message);
}

export async function deleteAdminArticle(articleId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("articles")
    .delete()
    .eq("id", articleId);
  if (error) throw new Error(error.message);
}
