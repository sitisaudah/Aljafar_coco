import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/routes";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Panel Admin",
  description: "Area administrator Aljafar Coco (dilindungi verifikasi role di server).",
};

async function AdminContent() {
  const session = await requireAdmin();

  return (
    <div className="rounded-3xl border border-line bg-white p-7 sm:p-9 space-y-4">
      <div className="inline-flex items-center gap-2 rounded-full bg-olive/10 px-3.5 py-1 text-xs font-semibold text-olive">
        <ShieldCheck className="size-4" aria-hidden />
        Role Admin Terverifikasi di Server
      </div>
      <h2 className="text-2xl font-semibold text-olive">
        Selamat datang, {session.profile?.full_name || session.user.email}
      </h2>
      <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
        Halaman ini dilindungi oleh verifikasi role server-side (
        <code>src/proxy.ts</code> dan <code>requireAdmin()</code>). Fitur
        manajemen produk, stok, pesanan, dan verifikasi pembayaran akan
        dibangun pada tahap berikutnya.
      </p>
      <div className="pt-2">
        <Link
          href={ROUTES.account}
          className={buttonVariants({ variant: "outline" })}
        >
          Kembali ke Akun
        </Link>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Admin" },
          ]}
        />

        <SectionHeading
          eyebrow="Administrator"
          title="Panel Admin Aljafar Coco"
          description="Akses terbatas hanya untuk akun dengan role admin."
        />

        <Suspense fallback={<Skeleton className="h-52 w-full rounded-3xl" />}>
          <AdminContent />
        </Suspense>
      </Container>
    </main>
  );
}
