import type { Article } from "@/types/article";

/**
 * Artikel edukasi seputar Virgin Coconut Oil (VCO).
 * Bersifat informatif umum (bukan klaim medis).
 */
export const ARTICLES: Article[] = [
  {
    slug: "mengenal-virgin-coconut-oil",
    title: "Mengenal Virgin Coconut Oil (VCO) dan Karakteristik Alaminya",
    excerpt:
      "Apa yang membedakan Virgin Coconut Oil dari minyak kelapa biasa? Pahami proses peras dingin, warna jernih, dan aroma alami kelapa segar.",
    category: "Edukasi VCO",
    coverImage: "/images/articles/article-apa-itu-vco.jpg",
    readingMinutes: 4,
    publishedAt: "2026-12-01",
    sections: [
      {
        paragraphs: [
          "Virgin Coconut Oil (VCO) adalah minyak kelapa murni yang diekstrak dari daging kelapa segar tanpa melalui proses pemutihan (bleaching), penghilangan bau (deodorizing), maupun pemanasan berlebih.",
          "Karena diproses secara minimal dari daging kelapa segar, VCO mempertahankan warna yang bening jernih serta aroma lembut khas kelapa alami.",
        ],
      },
      {
        heading: "Ciri-Ciri VCO Berkualitas",
        paragraphs: [
          "Secara visual dan sensorik, Virgin Coconut Oil yang diproses dengan baik memiliki beberapa ciri yang mudah dikenali:",
        ],
        list: [
          "Berwarna bening jernih saat berada pada suhu ruang di atas 24°C.",
          "Memiliki aroma kelapa segar yang ringan, tidak tengik, dan tidak berbau gosong.",
          "Tekstur halus dan cepat meresap ketika digunakan pada kulit atau rambut.",
          "Akan memadat menjadi putih bersih apabila disimpan di suhu dingin—ini adalah sifat alami minyak kelapa murni.",
        ],
      },
      {
        heading: "Mengapa Proses Tanpa Pemanasan Penting?",
        paragraphs: [
          "Metode peras dingin (cold process) tanpa pemanasan tinggi membantu menjaga karakter alami kelapa, termasuk kesegaran aroma serta kandungan lemak alaminya tetap terjaga hingga sampai ke tangan konsumen.",
        ],
      },
    ],
  },
  {
    slug: "perbedaan-vco-dan-minyak-kelapa-biasa",
    title: "Perbedaan VCO dan Minyak Kelapa Biasa yang Perlu Anda Tahu",
    excerpt:
      "Meski sama-sama berasal dari buah kelapa, bahan baku dan metode pengolahan VCO berbeda jauh dengan minyak kelapa kopra.",
    category: "Pengetahuan Produk",
    coverImage: "/images/articles/article-perbedaan-minyak.jpg",
    readingMinutes: 4,
    publishedAt: "2026-11-24",
    sections: [
      {
        paragraphs: [
          "Banyak orang mengira Virgin Coconut Oil sama dengan minyak goreng kelapa yang dijual di pasaran. Padahal, keduanya berbeda sejak pemilihan bahan baku hingga proses akhir.",
        ],
      },
      {
        heading: "1. Bahan Baku",
        paragraphs: [
          "Minyak kelapa biasa (RBD / Refined, Bleached, Deodorized) umumnya dibuat dari kopra, yaitu daging kelapa yang dikeringkan terlebih dahulu. Sebaliknya, VCO dibuat langsung dari 100% daging kelapa segar.",
        ],
      },
      {
        heading: "2. Metode Pengolahan",
        paragraphs: [
          "Minyak kopra melalui proses pemurnian suhu tinggi, pemutihan, dan penghilangan aroma agar stabil untuk menggoreng. Sementara VCO diproses dingin tanpa pemanasan dan tanpa bahan kimia tambahan.",
        ],
      },
      {
        heading: "3. Warna, Aroma, dan Kegunaan",
        paragraphs: [
          "Minyak kelapa biasa cenderung berwarna kuning pucat dengan aroma netral. VCO berwarna bening dengan aroma kelapa alami yang lembut, sehingga sering dipilih untuk konsumsi harian maupun perawatan kulit dan rambut.",
        ],
      },
    ],
  },
  {
    slug: "cara-menyimpan-vco-agar-tetap-segar",
    title: "Cara Menyimpan Virgin Coconut Oil agar Tetap Segar dan Tahan Lama",
    excerpt:
      "Panduan sederhana menyimpan botol VCO di rumah agar kualitas, kejernihan, dan aroma alaminya tetap terjaga.",
    category: "Tips Perawatan",
    coverImage: "/images/articles/article-penyimpanan.jpg",
    readingMinutes: 3,
    publishedAt: "2026-11-15",
    sections: [
      {
        paragraphs: [
          "Penyimpanan yang tepat membantu menjaga kualitas Virgin Coconut Oil tetap prima sejak pertama kali dibuka hingga tetes terakhir.",
        ],
      },
      {
        heading: "Langkah Penyimpanan yang Disarankan",
        paragraphs: [
          "Terapkan kebiasaan sederhana berikut saat menyimpan Aljafar Coco VCO di rumah:",
        ],
        list: [
          "Simpan di tempat yang sejuk, kering, dan terhindar dari paparan sinar matahari langsung.",
          "Pastikan tutup botol selalu rapat setelah digunakan agar tidak terkontaminasi kelembapan atau debu.",
          "Gunakan sendok yang bersih dan kering setiap kali mengambil minyak.",
          "Perhatikan kode produksi dan tanggal baik digunakan sebelum yang tertera pada bagian belakang kemasan.",
        ],
      },
      {
        heading: "Bagaimana Jika VCO Membeku?",
        paragraphs: [
          "VCO alami memiliki titik leleh sekitar 24°C. Jika ruangan sedang dingin atau ber-AC, minyak dapat berubah menjadi putih padat. Hal ini sepenuhnya normal dan tidak menandakan kerusakan. Cukup letakkan botol pada suhu ruang hangat atau rendam bagian bawah botol dalam air hangat sebentar hingga mencair kembali.",
        ],
      },
    ],
  },
];
