export interface FaqItem {
  id: string;
  category: "Produk" | "Penggunaan & Penyimpanan" | "Pemesanan";
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "apa-itu-vco",
    category: "Produk",
    question: "Apa itu Virgin Coconut Oil (VCO) Aljafar Coco?",
    answer:
      "Aljafar Coco VCO adalah minyak kelapa virgin yang terbuat dari 100% daging kelapa murni, diperas dingin tanpa pemanasan untuk menjaga kesegaran dan aroma asli kelapa. Diproduksi oleh AL-Jafar Coco di Desa Balobone, Buton Tengah, Sulawesi Tenggara.",
  },
  {
    id: "komposisi",
    category: "Produk",
    question: "Apakah ada bahan campuran atau pengawet di dalamnya?",
    answer:
      "Tidak. Sesuai informasi pada kemasan resmi, komposisi Aljafar Coco VCO adalah 100% Virgin Coconut Oil.",
  },
  {
    id: "legalitas",
    category: "Produk",
    question: "Apakah Aljafar Coco VCO sudah terdaftar BPOM dan Halal?",
    answer:
      "Ya, pada label kemasan resmi tercantum BPOM RI MD 022119000100105 serta sertifikasi Halal Indonesia dengan nomor ID74110002932520523.",
  },
  {
    id: "vco-membeku",
    category: "Penggunaan & Penyimpanan",
    question: "Mengapa VCO bisa berubah menjadi putih padat saat suhu dingin?",
    answer:
      "Minyak kelapa murni secara alami mulai memadat pada suhu di bawah sekitar 24°C. Kondisi ini normal dan tidak menurunkan kualitas produk. Letakkan botol di suhu ruang hangat untuk mencairkannya kembali.",
  },
  {
    id: "cara-simpan",
    category: "Penggunaan & Penyimpanan",
    question: "Bagaimana cara menyimpan Aljafar Coco VCO yang benar?",
    answer:
      "Simpan di tempat sejuk dan kering, jauhkan dari sinar matahari langsung, dan pastikan tutup botol selalu tertutup rapat. Cek kode produksi serta tanggal baik digunakan sebelum pada bagian belakang kemasan.",
  },
  {
    id: "cara-pakai",
    category: "Penggunaan & Penyimpanan",
    question: "Bagaimana cara penggunaan VCO sehari-hari?",
    answer:
      "VCO dapat digunakan sesuai kebutuhan harian, seperti dicampurkan pada makanan/minuman atau diaplikasikan secara luar untuk melembapkan kulit dan merawat rambut. Sesuaikan porsi dengan kebutuhan masing-masing.",
  },
  {
    id: "cara-pesan",
    category: "Pemesanan",
    question: "Bagaimana cara memesan Aljafar Coco VCO saat ini?",
    answer:
      "Fitur transaksi online sedang dalam tahap pengembangan. Untuk informasi harga, ketersediaan stok, dan pemesanan langsung, silakan hubungi kami melalui WhatsApp di 0821 9693 3594 (Siti Nurjanah) atau melalui halaman Kontak.",
  },
  {
    id: "ukuran-tersedia",
    category: "Pemesanan",
    question: "Ukuran kemasan apa saja yang tersedia?",
    answer:
      "Saat ini kemasan resmi yang tercatat pada label adalah botol isi bersih 100 ml. Untuk informasi ketersediaan ukuran lain, silakan hubungi kontak resmi kami.",
  },
];
