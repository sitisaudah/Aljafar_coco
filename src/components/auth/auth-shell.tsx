import { AlertCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { Container } from "@/components/common/container";
import { ROUTES } from "@/constants/routes";
import { isSupabaseConfigured } from "@/lib/env";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="flex flex-1 items-center py-8 sm:py-14">
      <Container className="max-w-md">
        <div className="rounded-3xl border border-line bg-white p-6 shadow-2xs sm:rounded-[2rem] sm:p-9">
          <div className="flex flex-col items-center text-center">
            <Link href={ROUTES.home} className="mb-3 inline-block sm:mb-4">
              <Image
                src="/logo/aljafar-coco-logo-transparent.png"
                alt="Aljafar Coco"
                width={126}
                height={56}
                className="h-11 w-auto object-contain sm:h-12"
              />
            </Link>
            <h1 className="text-2xl font-semibold text-olive sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {description}
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                Environment Supabase belum diisi di <code>.env.local</code>.
                Isi <code>NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> agar autentikasi
                dapat digunakan.
              </span>
            </div>
          )}

          <div className="mt-7">{children}</div>

          {footer && (
            <div className="mt-6 border-t border-line/70 pt-5 text-center text-sm text-ink-muted">
              {footer}
            </div>
          )}
        </div>
      </Container>
    </main>
  );
}
