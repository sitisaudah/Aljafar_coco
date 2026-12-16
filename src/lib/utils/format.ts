const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Format angka ke mata uang Rupiah, contoh: 75000 -> "Rp 75.000". */
export function formatRupiah(amount: number): string {
  return rupiahFormatter.format(amount);
}

/** Membuat slug URL dari teks, contoh: "VCO 250 ml" -> "vco-250-ml". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
