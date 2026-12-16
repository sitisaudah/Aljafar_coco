import type { Metadata } from "next";

import { AccountClient } from "@/components/auth/account-client";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Akun Saya",
  description: "Kelola profil dan sesi akun pelanggan Aljafar Coco.",
};

export default function AccountPage() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Beranda", href: ROUTES.home },
            { label: "Akun Saya" },
          ]}
        />

        <SectionHeading
          eyebrow="Akun Pelanggan"
          title="Akun Saya"
          description="Kelola data profil, pantau role akun, dan akses riwayat pesanan Aljafar Coco Anda."
        />

        <AccountClient />
      </Container>
    </main>
  );
}
