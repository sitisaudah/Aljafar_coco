import { resolveProductImageUrl } from "@/features/products/services/product-service";
import { createClient } from "@/lib/supabase/client";
import { STORAGE_BUCKETS, uploadToStorage } from "@/lib/supabase/storage";
import { slugify } from "@/lib/utils/format";
import type { InventoryChangeType } from "@/types/database.types";

export interface AdminCategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface AdminVariantRow {
  id: string;
  productId: string;
  label: string;
  sku: string | null;
  volumeMl: number | null;
  price: number;
  stock: number;
  isActive: boolean;
}

export interface AdminProductImageRow {
  id: string;
  productId: string;
  storagePath: string;
  url: string;
  altText: string;
  isPrimary: boolean;
}

export interface AdminProductRow {
  id: string;
  categoryId: string | null;
  categoryName: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  composition: string;
  packagingType: string | null;
  bpomNumber: string | null;
  halalNumber: string | null;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
  variants: AdminVariantRow[];
  images: AdminProductImageRow[];
}

export interface AdminInventoryRow {
  variantId: string;
  productId: string;
  productName: string;
  variantLabel: string;
  sku: string | null;
  price: number;
  stock: number;
  isActive: boolean;
}

export interface AdminInventoryLogRow {
  id: string;
  productName: string;
  variantLabel: string;
  changeType: InventoryChangeType;
  quantityDelta: number;
  stockBefore: number;
  stockAfter: number;
  note: string | null;
  createdAt: string;
}

export async function fetchAdminCategories(): Promise<AdminCategoryRow[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, sort_order, is_active")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  }));
}

export async function createAdminCategory(input: {
  name: string;
  description?: string;
}): Promise<AdminCategoryRow> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("categories")
    .insert({
      name: input.name.trim(),
      slug: slugify(input.name),
      description: input.description?.trim() || null,
    })
    .select("id, name, slug, description, sort_order, is_active")
    .single();

  if (error) throw new Error(error.message);
  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description,
    sortOrder: data.sort_order,
    isActive: data.is_active,
  };
}

export async function fetchAdminProducts(): Promise<AdminProductRow[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id,
      category_id,
      name,
      slug,
      short_description,
      description,
      composition,
      packaging_type,
      bpom_number,
      halal_number,
      is_featured,
      is_active,
      created_at,
      categories ( name ),
      product_variants ( id, product_id, label, sku, volume_ml, price, stock, is_active ),
      product_images ( id, product_id, storage_path, alt_text, is_primary, sort_order )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  interface RawAdminProduct {
    id: string;
    category_id: string | null;
    name: string;
    slug: string;
    short_description: string;
    description: string;
    composition: string;
    packaging_type: string | null;
    bpom_number: string | null;
    halal_number: string | null;
    is_featured: boolean;
    is_active: boolean;
    created_at: string;
    categories: { name: string } | null;
    product_variants: {
      id: string;
      product_id: string;
      label: string;
      sku: string | null;
      volume_ml: number | null;
      price: number;
      stock: number;
      is_active: boolean;
    }[];
    product_images: {
      id: string;
      product_id: string;
      storage_path: string;
      alt_text: string;
      is_primary: boolean;
      sort_order: number;
    }[];
  }

  return ((data ?? []) as unknown as RawAdminProduct[]).map((row) => ({
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? "Tanpa Kategori",
    name: row.name,
    slug: row.slug,
    shortDescription: row.short_description,
    description: row.description,
    composition: row.composition,
    packagingType: row.packaging_type,
    bpomNumber: row.bpom_number,
    halalNumber: row.halal_number,
    isFeatured: row.is_featured,
    isActive: row.is_active,
    createdAt: row.created_at,
    variants: (row.product_variants ?? []).map((v) => ({
      id: v.id,
      productId: v.product_id,
      label: v.label,
      sku: v.sku,
      volumeMl: v.volume_ml,
      price: v.price,
      stock: v.stock,
      isActive: v.is_active,
    })),
    images: [...(row.product_images ?? [])]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((img) => ({
        id: img.id,
        productId: img.product_id,
        storagePath: img.storage_path,
        url: resolveProductImageUrl(img.storage_path),
        altText: img.alt_text,
        isPrimary: img.is_primary,
      })),
  }));
}

export interface UpsertProductInput {
  id?: string;
  name: string;
  slug?: string;
  categoryId?: string | null;
  shortDescription: string;
  description: string;
  composition: string;
  packagingType?: string;
  bpomNumber?: string;
  halalNumber?: string;
  isFeatured: boolean;
  isActive: boolean;
}

export async function saveAdminProduct(input: UpsertProductInput) {
  const supabase = createClient();
  const payload = {
    name: input.name.trim(),
    slug: input.slug?.trim() ? slugify(input.slug) : slugify(input.name),
    category_id: input.categoryId || null,
    short_description: input.shortDescription.trim(),
    description: input.description.trim(),
    composition: input.composition.trim() || "100% Virgin Coconut Oil",
    packaging_type: input.packagingType?.trim() || "Botol",
    bpom_number: input.bpomNumber?.trim() || null,
    halal_number: input.halalNumber?.trim() || null,
    is_featured: input.isFeatured,
    is_active: input.isActive,
  };

  if (input.id) {
    const { data, error } = await supabase
      .from("products")
      .update(payload)
      .eq("id", input.id)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return data.id;
  }

  const { data, error } = await supabase
    .from("products")
    .insert(payload)
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id;
}

export async function deleteAdminProduct(productId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("products").delete().eq("id", productId);
  if (error) throw new Error(error.message);
}

export async function uploadAdminProductImage({
  productId,
  file,
  altText,
  isPrimary,
}: {
  productId: string;
  file: File;
  altText?: string;
  isPrimary?: boolean;
}): Promise<void> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${productId}/${Date.now()}.${ext}`;

  await uploadToStorage({
    bucket: STORAGE_BUCKETS.productImages,
    path,
    file,
  });

  const supabase = createClient();
  const { error } = await supabase.from("product_images").insert({
    product_id: productId,
    storage_path: path,
    alt_text: altText?.trim() || "",
    is_primary: Boolean(isPrimary),
  });
  if (error) throw new Error(error.message);
}

export async function deleteAdminProductImage({
  imageId,
  storagePath,
}: {
  imageId: string;
  storagePath: string;
}): Promise<void> {
  const supabase = createClient();
  if (!storagePath.startsWith("/") && !storagePath.startsWith("http")) {
    await supabase.storage
      .from(STORAGE_BUCKETS.productImages)
      .remove([storagePath]);
  }
  const { error } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId);
  if (error) throw new Error(error.message);
}

export interface UpsertVariantInput {
  id?: string;
  productId: string;
  label: string;
  sku?: string;
  volumeMl?: number | null;
  price: number;
  stock: number;
  isActive: boolean;
}

export async function saveAdminVariant(input: UpsertVariantInput) {
  const supabase = createClient();
  const payload = {
    product_id: input.productId,
    label: input.label.trim(),
    sku: input.sku?.trim() || null,
    volume_ml: input.volumeMl || null,
    price: Math.max(0, Math.round(input.price)),
    stock: Math.max(0, Math.round(input.stock)),
    is_active: input.isActive,
  };

  if (input.id) {
    const { error } = await supabase
      .from("product_variants")
      .update(payload)
      .eq("id", input.id);
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await supabase.from("product_variants").insert(payload);
  if (error) throw new Error(error.message);
}

export async function deleteAdminVariant(variantId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("product_variants")
    .delete()
    .eq("id", variantId);
  if (error) throw new Error(error.message);
}

export async function fetchAdminInventory(): Promise<AdminInventoryRow[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("product_variants")
    .select("id, product_id, label, sku, price, stock, is_active, products ( name )")
    .order("stock", { ascending: true });

  if (error) throw new Error(error.message);

  return (
    (data ?? []) as unknown as {
      id: string;
      product_id: string;
      label: string;
      sku: string | null;
      price: number;
      stock: number;
      is_active: boolean;
      products: { name: string } | null;
    }[]
  ).map((row) => ({
    variantId: row.id,
    productId: row.product_id,
    productName: row.products?.name ?? "Produk",
    variantLabel: row.label,
    sku: row.sku,
    price: row.price,
    stock: row.stock,
    isActive: row.is_active,
  }));
}

export async function fetchAdminInventoryLogs(): Promise<AdminInventoryLogRow[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("inventory_logs")
    .select(
      "id, change_type, quantity_delta, stock_before, stock_after, note, created_at, product_variants ( label, products ( name ) )",
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message);

  return (
    (data ?? []) as unknown as {
      id: string;
      change_type: InventoryChangeType;
      quantity_delta: number;
      stock_before: number;
      stock_after: number;
      note: string | null;
      created_at: string;
      product_variants: {
        label: string;
        products: { name: string } | null;
      } | null;
    }[]
  ).map((row) => ({
    id: row.id,
    productName: row.product_variants?.products?.name ?? "Produk",
    variantLabel: row.product_variants?.label ?? "-",
    changeType: row.change_type,
    quantityDelta: row.quantity_delta,
    stockBefore: row.stock_before,
    stockAfter: row.stock_after,
    note: row.note,
    createdAt: row.created_at,
  }));
}

export async function adjustAdminStock({
  variantId,
  newStock,
  changeType,
  note,
}: {
  variantId: string;
  newStock: number;
  changeType: InventoryChangeType;
  note?: string;
}): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.rpc("admin_adjust_stock", {
    p_variant_id: variantId,
    p_new_stock: newStock,
    p_change_type: changeType,
    p_note: note?.trim() || null,
  });

  if (error) throw new Error(error.message);
}
