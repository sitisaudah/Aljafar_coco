/**
 * Informasi brand yang bersumber LANGSUNG dari label kemasan resmi
 * (Kemasan_VCO_FIKS.jpeg). Jangan menambahkan klaim di luar data ini.
 */
export const BRAND_INFO = {
  producer: "AL-Jafar Coco",
  address: {
    village: "Desa Balobone",
    regency: "Buton Tengah",
    postalCode: "93762",
    province: "Sulawesi Tenggara",
    country: "Indonesia",
  },
  claim:
    "Terbuat dari 100% daging kelapa murni, diperas dingin tanpa pemanasan untuk menjaga kesegaran dan aroma asli kelapa.",
  composition: "100% Virgin Coconut Oil",
  bpomNumber: "BPOM RI MD 022119000100105",
  halalNumber: "ID74110002932520523",
  contact: {
    name: "Siti Nurjanah",
    whatsappDisplay: "0821 9693 3594",
    whatsappNumber: "6282196933594",
    facebookName: "Siti Nurjanah",
  },
} as const;

export const FULL_ADDRESS = `${BRAND_INFO.address.village}, ${BRAND_INFO.address.regency}, ${BRAND_INFO.address.postalCode}, ${BRAND_INFO.address.province} - ${BRAND_INFO.address.country}`;

export function getWhatsappUrl(message?: string): string {
  const base = `https://wa.me/${BRAND_INFO.contact.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * Informasi nilai gizi sesuai label kemasan 100 ml.
 * TODO: konfirmasi takaran saji ke pemilik brand — label tertulis
 * "100 ml" namun "10 sajian per kemasan" (kemungkinan 10 ml).
 */
export const NUTRITION_FACTS = {
  servingSize: "100 ml",
  servingsPerPack: "10 sajian per kemasan",
  energy: "90 kkal",
  rows: [
    { label: "Lemak Total", amount: "10 g", dailyValue: "16%" },
    { label: "Lemak Jenuh", amount: "9.2 g", dailyValue: "46%" },
    { label: "Protein", amount: "0 g", dailyValue: "0%" },
    { label: "Karbohidrat Total", amount: "0 g", dailyValue: "0%" },
    { label: "Gula Total", amount: "0 g", dailyValue: null },
    { label: "Garam (natrium)", amount: "0 mg", dailyValue: "0%" },
  ],
  note: "Persen AKG berdasarkan kebutuhan energi 2150 kkal. Kebutuhan energi Anda mungkin lebih tinggi atau lebih rendah.",
} as const;
