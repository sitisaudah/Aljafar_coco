"use client";

import type { ReactNode } from "react";

import { ToastProvider } from "@/components/ui/toast";
import { QueryProvider } from "@/lib/tanstack-query/query-provider";

interface AppProvidersProps {
  children: ReactNode;
}

/** Gabungan seluruh provider global aplikasi. */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      <ToastProvider>{children}</ToastProvider>
    </QueryProvider>
  );
}
