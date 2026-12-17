export interface ProductImage {
  src: string;
  alt: string;
}

export interface ProductVariant {
  id: string;
  /** Label ukuran, contoh: "100 ml" */
  label: string;
  volumeMl: number;
  /** null = harga belum ditetapkan */
  price: number | null;
  /** null = informasi stok belum tersedia */
  stock: number | null;
}

export interface ProductPackaging {
  netContent: string;
  type: string;
  notes: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName?: string;
  shortDescription: string;
  description: string[];
  images: ProductImage[];
  variants: ProductVariant[];
  composition: string;
  packaging: ProductPackaging;
  highlights: string[];
  isFeatured: boolean;
  /** true = data contoh untuk kebutuhan tampilan, bukan produk nyata */
  isPlaceholder: boolean;
  createdAt: string;
}

export type ProductSortOption = "newest" | "name-asc" | "price-asc" | "price-desc";

export interface ProductFilters {
  search?: string;
  categorySlug?: string;
  size?: string;
  sort?: ProductSortOption;
}
