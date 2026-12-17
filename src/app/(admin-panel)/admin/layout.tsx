import { Suspense, type ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/supabase/auth";

async function AdminAuthGuard({ children }: { children: ReactNode }) {
  const session = await requireAdmin();

  return (
    <AdminShell
      adminName={session.profile?.full_name || "Administrator"}
      adminEmail={session.user.email ?? "-"}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-cream p-8">
          <Skeleton className="h-64 w-full max-w-4xl rounded-3xl" />
        </div>
      }
    >
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </Suspense>
  );
}
