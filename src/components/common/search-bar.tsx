"use client";

import { Search, X } from "lucide-react";
import type { FormEvent } from "react";

import { cn } from "@/lib/utils/cn";

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Cari produk Aljafar Coco...",
  ariaLabel = "Cari produk",
  className,
}: SearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.(value);
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn("relative flex w-full items-center", className)}
    >
      <Search
        className="pointer-events-none absolute left-4 size-4 text-ink-muted"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={cn(
          "h-11 w-full rounded-full border border-line bg-white pr-10 pl-11 text-sm text-ink placeholder:text-ink-muted/75",
          "transition-colors focus:border-olive focus:outline-none",
        )}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Hapus pencarian"
          className="absolute right-3 rounded-full p-1 text-ink-muted transition-colors hover:bg-cream hover:text-ink"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </form>
  );
}
