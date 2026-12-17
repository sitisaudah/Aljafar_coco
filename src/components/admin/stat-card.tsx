import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export interface StatCardProps {
  label: string;
  value: string;
  helper?: string;
  icon: ReactNode;
  accent?: "olive" | "forest" | "amber";
}

export function StatCard({
  label,
  value,
  helper,
  icon,
  accent = "olive",
}: StatCardProps) {
  return (
    <div className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
            {label}
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl",
            accent === "olive" && "bg-olive/10 text-olive",
            accent === "forest" && "bg-forest/10 text-forest",
            accent === "amber" && "bg-amber-100 text-amber-700",
          )}
        >
          {icon}
        </span>
      </div>
      {helper && <p className="mt-2 text-xs text-ink-muted">{helper}</p>}
    </div>
  );
}
