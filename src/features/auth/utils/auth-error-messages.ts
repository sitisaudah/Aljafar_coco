/**
 * Memetakan error mentah dari Supabase Auth / jaringan menjadi pesan bahasa Indonesia
 * yang ramah dan aman (tidak membocorkan status registrasi email saat login).
 */
export function mapAuthErrorMessage(
  error: unknown,
  context: "login" | "register" | "reset" = "login",
): string {
  const raw =
    error instanceof Error
      ? error.message.toLowerCase()
      : String(error ?? "").toLowerCase();

  // Gangguan koneksi atau server
  if (
    raw.includes("failed to fetch") ||
    raw.includes("network") ||
    raw.includes("timeout") ||
    raw.includes("econnrefused") ||
    raw.includes("503") ||
    raw.includes("500") ||
    raw.includes("supabase belum dikonfigurasi")
  ) {
    return "Terjadi kendala saat menghubungkan ke server. Silakan coba beberapa saat lagi.";
  }

  // Terlalu banyak percobaan
  if (raw.includes("rate limit") || raw.includes("too many requests")) {
    return "Terlalu banyak percobaan. Silakan tunggu beberapa menit lalu coba lagi.";
  }

  // Error khusus login (tidak membedakan email belum terdaftar vs password salah demi keamanan)
  if (context === "login") {
    if (
      raw.includes("invalid login credentials") ||
      raw.includes("invalid_credentials") ||
      raw.includes("invalid email or password") ||
      raw.includes("email not confirmed")
    ) {
      return "Email atau kata sandi yang kamu masukkan belum tepat. Silakan periksa kembali dan coba lagi.";
    }
  }

  // Error khusus registrasi
  if (context === "register") {
    if (
      raw.includes("already registered") ||
      raw.includes("already been registered") ||
      raw.includes("user already exists")
    ) {
      return "Alamat email ini sudah terdaftar. Silakan masuk atau gunakan opsi Lupa kata sandi.";
    }
    if (raw.includes("password") && raw.includes("weak")) {
      return "Kata sandi terlalu lemah. Gunakan kombinasi huruf dan angka minimal 8 karakter.";
    }
  }

  // Error reset password
  if (context === "reset") {
    if (raw.includes("same password") || raw.includes("different from the old")) {
      return "Kata sandi baru harus berbeda dari kata sandi sebelumnya.";
    }
    if (raw.includes("session") || raw.includes("expired")) {
      return "Tautan pengaturan ulang sudah tidak berlaku. Silakan minta tautan baru.";
    }
  }

  return "Terjadi kendala saat memproses permintaan. Silakan coba beberapa saat lagi.";
}
