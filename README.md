# Aljafar Coco — E-Commerce Virgin Coconut Oil (VCO)

Website e-commerce resmi untuk **Aljafar Coco**, produsen Virgin Coconut Oil (VCO) murni dari Desa Balobone, Buton Tengah, Sulawesi Tenggara. Dibangun dengan Next.js App Router, TypeScript, Tailwind CSS v4, TanStack Query v5, dan Supabase (Database PostgreSQL, Auth, Storage, dan Row Level Security).

---

## Teknologi yang Digunakan

- **Framework:** Next.js 16 (App Router & Turbopack) + React 19
- **Bahasa:** TypeScript (strict mode, tanpa `any`)
- **Styling:** Tailwind CSS v4 + Lucide React
- **State & Server Cache:** TanStack Query v5 (`@tanstack/react-query`)
- **Backend & Database:** Supabase (PostgreSQL 17, Auth PKCE, Storage, Row Level Security)
- **Validasi:** Zod
- **Linting:** ESLint + `eslint-config-next` + `@tanstack/eslint-plugin-query`

---

## Struktur Folder

```text
src/
  app/
    (admin-auth)/admin/login/     # Login khusus administrator
    (admin-panel)/admin/          # Dashboard, Produk, Stok, Pesanan, Pembayaran, Pelanggan, Ulasan, Artikel, Laporan
    api/payments/midtrans/        # Endpoint token & webhook Midtrans (server-only)
    auth/callback/                # Callback PKCE Supabase Auth
    products/, cart/, checkout/, orders/, account/, login/, register/, ...
    about/, about-vco/, articles/, faq/, contact/
    robots.ts, sitemap.ts
  components/
    admin/                        # Sidebar admin, modal konfirmasi, grafik, manager CRUD
    auth/                         # Form login, register, reset password, profil akun
    cart/, checkout/, orders/     # Komponen alur transaksi pelanggan
    home/, layout/, product/      # Komponen storefront
    common/, ui/, providers/      # Reusable UI, Toast, Skeleton, QueryProvider
  constants/                      # Data brand resmi, route, FAQ
  features/                       # Layer service Supabase per domain (admin, auth, cart, categories, customers, orders, products, reviews, articles)
  hooks/
    queries/                      # Custom hooks useQuery per fitur
    mutations/                    # Custom hooks useMutation + invalidateQueries per fitur
  lib/
    env.ts                        # Akses environment variables terpusat
    payments/midtrans.ts          # Helper server-only Midtrans Snap & SHA-512 webhook
    supabase/                     # client.ts, server.ts, proxy.ts, auth.ts, storage.ts
    tanstack-query/               # query-client.ts, query-keys.ts, query-provider.tsx
    utils/, validations/          # Format Rupiah, slugify, cn, skema Zod
  types/                          # database.types.ts & tipe domain
  proxy.ts                        # Next.js 16 Proxy (refresh sesi & proteksi /admin)
public/
  images/                         # Aset gambar produk & editorial
  logo/                           # Logo Aljafar Coco
supabase/
  migrations/                     # Seluruh migration SQL (skema, RLS, Storage, RPC)
  tests/verify_rls.sql            # Skrip verifikasi RLS & constraint
```

---

## Instalasi

Pastikan **Node.js 20+** sudah terpasang.

```bash
git clone <url-repository-anda>
cd WEB_VCO2
npm install
```

*(Di Windows PowerShell yang membatasi `npm.ps1`, gunakan `npm.cmd`.)*

---

## Konfigurasi Environment

Salin `.env.example` menjadi `.env.local`, lalu isi nilainya:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<supabase-publishable-or-anon-key>

# Opsional — hanya untuk server (JANGAN gunakan awalan NEXT_PUBLIC_)
MIDTRANS_SERVER_KEY=
MIDTRANS_IS_PRODUCTION=false
```

> **Keamanan:** Jangan pernah menaruh `SUPABASE_SERVICE_ROLE_KEY` atau `MIDTRANS_SERVER_KEY` dengan awalan `NEXT_PUBLIC_`, dan jangan commit `.env.local` ke Git.

---

## Setup Supabase & Database Migration

1. Buat project baru di [Supabase Dashboard](https://supabase.com/dashboard) (disarankan region `ap-southeast-1` / Singapore).
2. Jalankan seluruh file di `supabase/migrations/` secara berurutan melalui **SQL Editor** atau Supabase CLI (`supabase db push`):
   1. `202612160001_init_schema.sql` — 15 tabel inti, relasi FK, index, constraint `stock >= 0`, dan trigger registrasi.
   2. `202612160002_rls_policies.sql` — Row Level Security di seluruh 15 tabel & guard trigger.
   3. `202612160003_storage_buckets.sql` — 4 bucket Storage (`product-images`, `article-images`, `review-images`, dan `payment-proofs` private).
   4. `202612160004_harden_security_definer.sql` — Isolasi `private.is_admin()` dan pencabutan RPC publik untuk trigger.
   5. `202612160005_checkout_and_transactions.sql` — RPC `create_order_from_cart`, `submit_payment_proof`, idempotency key, dan RLS ulasan pembeli terverifikasi.
   6. `202612160006_fix_payment_proof_guard.sql` — Penyesuaian guard transisi bukti transfer.
   7. `202612170001_admin_operations.sql` — RPC `admin_adjust_stock` dan `admin_verify_payment`.
3. Konfigurasikan **Authentication → URL Configuration** di Supabase Dashboard:
   - **Site URL:** domain produksi Anda (contoh `https://aljafar-coco.vercel.app`)
   - **Redirect URLs:**
     - `https://aljafar-coco.vercel.app/auth/callback`
     - `http://localhost:3000/auth/callback`
4. *(Disarankan)* Aktifkan **Leaked Password Protection** pada *Authentication → Password Security*.

---

## Cara Menjalankan Project (Lokal)

```bash
npm run dev
```

Buka `http://localhost:3000`.

Perintah verifikasi kualitas kode:

```bash
npm run lint          # ESLint
npx tsc --noEmit      # TypeScript check
npm run build         # Production build
```

---

## Cara Membuat Akun Admin

Registrasi publik di `/register` **selalu** menetapkan role `customer` melalui trigger database. Untuk mempromosikan satu akun menjadi admin:

1. Daftarkan akun terlebih dahulu di `/register`.
2. Ambil `UID` user dari **Supabase Dashboard → Authentication → Users**.
3. Jalankan SQL berikut di **Supabase SQL Editor**:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE id = '<UUID-USER-ADMIN>';
```

4. Login melalui `/admin/login`.

---

## Cara Deployment ke Vercel

1. Push repository ke GitHub (pastikan `.env.local` tidak ikut ter-commit).
2. Import repository di [Vercel Dashboard](https://vercel.com).
3. Buka **Project → Settings → Environment Variables**, lalu tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - *(Opsional)* `MIDTRANS_SERVER_KEY`, `MIDTRANS_IS_PRODUCTION`
4. Klik **Deploy** (atau **Redeploy** setelah mengubah environment variables).
5. Pastikan domain Vercel telah didaftarkan di **Supabase → Authentication → URL Configuration** (`Site URL` & `Redirect URLs`).
