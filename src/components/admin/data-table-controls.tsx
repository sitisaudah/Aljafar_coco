"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { SearchBar } from "@/components/common/search-bar";
import { Button } from "@/components/ui/button";

export function TableSearchHeader({
  search,
  onSearchChange,
  placeholder = "Cari data...",
  rightSlot,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <SearchBar
        value={search}
        onChange={onSearchChange}
        placeholder={placeholder}
        className="sm:max-w-sm"
      />
      {rightSlot && <div className="flex flex-wrap items-center gap-2">{rightSlot}</div>}
    </div>
  );
}

export function TablePagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) {
    return (
      <p className="text-xs text-ink-muted">
        Total {totalItems} data
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
      <p className="text-xs text-ink-muted">
        Halaman {page} dari {totalPages} · Total {totalItems} data
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" aria-hidden />
          Sebelumnya
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Berikutnya
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}
