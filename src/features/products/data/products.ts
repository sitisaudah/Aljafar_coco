import { BRAND_INFO } from "@/constants/brand";
import type { Product } from "@/types/product";

/**
 * DATA SEMENTARA untuk kebutuhan tampilan (akan digantikan tabel Supabase).
 *
 * - Produk "VCO 100 ml" mengikuti data label kemasan resmi.
 * - Harga & stok sengaja `null` karena belum ditetapkan pemilik brand.
 * - Produk dengan `isPlaceholder: true` hanyalah CONTOH tampilan
 *   untuk menguji grid/filter/sorting, bukan produk yang dijual.
 */
export const PRODUCTS: Product[] = [
  {
    id: "prd-vco-100ml",
    slug: "aljafar-coco-vco-100ml",
    name: "Aljafar Coco Virgin Coconut Oil",
    categorySlug: "virgin-coconut-oil",
    shortDescription:
      "Minyak kelapa virgin dari 100% daging kelapa murni, diperas dingin tanpa pemanasan.",
    description: [
      BRAND_INFO.claim,
      "Diproduksi oleh AL-Jafar Coco di Desa Balobone, Buton Tengah, Sulawesi Tenggara.",
    ],
    images: [
      {
        src: "/images/products/vco-100ml-main.jpg",
        alt: "Botol Aljafar Coco Virgin Coconut Oil 100 ml",
      },
      {
        src: "/images/products/vco-100ml-detail.jpg",
        alt: "Detail minyak kelapa virgin jernih dituang ke mangkuk kaca",
      },
      {
        src: "/images/products/vco-100ml-ingredients.jpg",
        alt: "Daging kelapa segar sebagai bahan baku Aljafar Coco VCO",
      },
      {
        src: "/images/kemasan-vco.jpeg",
        alt: "Desain label kemasan resmi Aljafar Coco VCO",
      },
    ],
    variants: [
      {
        id: "var-100ml",
        label: "100 ml",
        volumeMl: 100,
        price: null,
        stock: null,
      },
    ],
    composition: BRAND_INFO.composition,
    packaging: {
      netContent: "100 ml",
      type: "Botol",
      notes: [
        "Kode produksi & tanggal baik digunakan sebelum: lihat bagian belakang kemasan.",
      ],
    },
    highlights: [
      "100% daging kelapa murni",
      "Diperas dingin tanpa pemanasan",
      "Menjaga kesegaran & aroma asli kelapa",
    ],
    isFeatured: true,
    isPlaceholder: false,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "prd-placeholder-250ml",
    slug: "contoh-produk-ukuran-sedang",
    name: "Contoh Produk – Ukuran Sedang",
    categorySlug: "virgin-coconut-oil",
    shortDescription:
      "Placeholder tampilan. Data produk asli akan diisi dari dashboard admin.",
    description: [
      "Ini adalah produk contoh untuk kebutuhan visual sementara dan tidak dijual.",
    ],
    images: [
      {
        src: "/images/articles/article-penyimpanan.jpg",
        alt: "Contoh foto produk",
      },
    ],
    variants: [
      {
        id: "var-placeholder-250",
        label: "250 ml",
        volumeMl: 250,
        price: null,
        stock: null,
      },
    ],
    composition: "Akan diisi",
    packaging: { netContent: "Akan diisi", type: "Akan diisi", notes: [] },
    highlights: [],
    isFeatured: true,
    isPlaceholder: true,
    createdAt: "2026-11-20T00:00:00.000Z",
  },
  {
    id: "prd-placeholder-paket",
    slug: "contoh-produk-paket",
    name: "Contoh Produk – Paket",
    categorySlug: "paket",
    shortDescription:
      "Placeholder tampilan. Data produk asli akan diisi dari dashboard admin.",
    description: [
      "Ini adalah produk contoh untuk kebutuhan visual sementara dan tidak dijual.",
    ],
    images: [
      {
        src: "/images/articles/article-perbedaan-minyak.jpg",
        alt: "Contoh foto produk paket",
      },
    ],
    variants: [
      {
        id: "var-placeholder-paket",
        label: "Paket",
        volumeMl: 0,
        price: null,
        stock: null,
      },
    ],
    composition: "Akan diisi",
    packaging: { netContent: "Akan diisi", type: "Akan diisi", notes: [] },
    highlights: [],
    isFeatured: true,
    isPlaceholder: true,
    createdAt: "2026-11-10T00:00:00.000Z",
  },
];
