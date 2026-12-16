import { resolveProductImageUrl } from "@/features/products/services/product-service";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";

export interface CartItemDetail {
  id: string;
  cartId: string;
  productVariantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantLabel: string;
  unitPrice: number;
  stock: number;
  quantity: number;
  lineTotal: number;
  imageUrl: string;
  isAvailable: boolean;
}

export interface CartSummary {
  cartId: string | null;
  items: CartItemDetail[];
  totalQuantity: number;
  subtotal: number;
}

interface RawCartItem {
  id: string;
  cart_id: string;
  product_variant_id: string;
  quantity: number;
  product_variants: {
    id: string;
    label: string;
    price: number;
    stock: number;
    is_active: boolean;
    products: {
      id: string;
      slug: string;
      name: string;
      is_active: boolean;
      product_images: {
        storage_path: string;
        is_primary: boolean;
        sort_order: number;
      }[];
    } | null;
  } | null;
}

async function getOrCreateUserCartId(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: existing, error: fetchError } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchError) {
    throw new Error(fetchError.message);
  }

  if (existing) {
    return existing.id;
  }

  const { data: created, error: createError } = await supabase
    .from("carts")
    .insert({ user_id: user.id })
    .select("id")
    .single();

  if (createError) {
    throw new Error(createError.message);
  }

  return created.id;
}

/** Mengambil isi keranjang pelanggan beserta harga & stok terbaru dari database. */
export async function fetchCart(): Promise<CartSummary> {
  const empty: CartSummary = {
    cartId: null,
    items: [],
    totalQuantity: 0,
    subtotal: 0,
  };

  if (!isSupabaseConfigured) return empty;

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return empty;

  const { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!cart) return empty;

  const { data, error } = await supabase
    .from("cart_items")
    .select(
      `
      id,
      cart_id,
      product_variant_id,
      quantity,
      product_variants (
        id,
        label,
        price,
        stock,
        is_active,
        products (
          id,
          slug,
          name,
          is_active,
          product_images ( storage_path, is_primary, sort_order )
        )
      )
    `,
    )
    .eq("cart_id", cart.id)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const items: CartItemDetail[] = ((data ?? []) as unknown as RawCartItem[])
    .filter((row) => row.product_variants && row.product_variants.products)
    .map((row) => {
      const variant = row.product_variants!;
      const product = variant.products!;
      const primaryImage = [...(product.product_images ?? [])].sort((a, b) => {
        if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
        return a.sort_order - b.sort_order;
      })[0];

      return {
        id: row.id,
        cartId: row.cart_id,
        productVariantId: row.product_variant_id,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        variantLabel: variant.label,
        unitPrice: variant.price,
        stock: variant.stock,
        quantity: row.quantity,
        lineTotal: variant.price * row.quantity,
        imageUrl: primaryImage
          ? resolveProductImageUrl(primaryImage.storage_path)
          : "/images/products/vco-100ml-main.jpg",
        isAvailable:
          product.is_active && variant.is_active && variant.stock >= row.quantity,
      };
    });

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

  return {
    cartId: cart.id,
    items,
    totalQuantity,
    subtotal,
  };
}

/** Menambahkan varian produk ke keranjang dengan validasi stok terbaru dari DB. */
export async function addToCart({
  productVariantId,
  quantity,
}: {
  productVariantId: string;
  quantity: number;
}): Promise<void> {
  if (quantity <= 0) {
    throw new Error("Jumlah produk minimal 1.");
  }

  const cartId = await getOrCreateUserCartId();
  if (!cartId) {
    throw new Error("Silakan masuk terlebih dahulu untuk menambahkan ke keranjang.");
  }

  const supabase = createClient();

  const { data: variant, error: variantError } = await supabase
    .from("product_variants")
    .select("id, stock, is_active")
    .eq("id", productVariantId)
    .maybeSingle();

  if (variantError || !variant || !variant.is_active) {
    throw new Error("Varian produk tidak ditemukan atau sudah tidak aktif.");
  }

  const { data: existingItem } = await supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("cart_id", cartId)
    .eq("product_variant_id", productVariantId)
    .maybeSingle();

  const nextQuantity = (existingItem?.quantity ?? 0) + quantity;
  if (nextQuantity > variant.stock) {
    throw new Error(
      `Stok tidak mencukupi. Stok tersedia saat ini: ${variant.stock}.`,
    );
  }

  if (existingItem) {
    const { error } = await supabase
      .from("cart_items")
      .update({ quantity: nextQuantity })
      .eq("id", existingItem.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("cart_items").insert({
      cart_id: cartId,
      product_variant_id: productVariantId,
      quantity: nextQuantity,
    });
    if (error) throw new Error(error.message);
  }
}

/** Mengubah jumlah item keranjang (atau menghapus jika <= 0) dengan validasi stok. */
export async function updateCartItemQuantity({
  cartItemId,
  productVariantId,
  quantity,
}: {
  cartItemId: string;
  productVariantId: string;
  quantity: number;
}): Promise<void> {
  if (quantity <= 0) {
    await removeCartItem(cartItemId);
    return;
  }

  const supabase = createClient();
  const { data: variant, error: variantError } = await supabase
    .from("product_variants")
    .select("stock, is_active")
    .eq("id", productVariantId)
    .maybeSingle();

  if (variantError || !variant || !variant.is_active) {
    throw new Error("Varian produk sudah tidak tersedia.");
  }

  if (quantity > variant.stock) {
    throw new Error(
      `Jumlah melebihi stok tersedia (${variant.stock}).`,
    );
  }

  const { error } = await supabase
    .from("cart_items")
    .update({ quantity })
    .eq("id", cartItemId);

  if (error) {
    throw new Error(error.message);
  }
}

/** Menghapus item dari keranjang. */
export async function removeCartItem(cartItemId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("id", cartItemId);

  if (error) {
    throw new Error(error.message);
  }
}
