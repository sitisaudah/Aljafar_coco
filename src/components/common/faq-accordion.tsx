"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

import type { FaqItem } from "@/constants/faq";
import { cn } from "@/lib/utils/cn";

interface FaqAccordionProps {
  items: FaqItem[];
}

const CATEGORIES: ("Semua" | FaqItem["category"])[] = [
  "Semua",
  "Produk",
  "Penggunaan & Penyimpanan",
  "Pemesanan",
];

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | FaqItem["category"]
  >("Semua");
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const visibleItems =
    selectedCategory === "Semua"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={cn(
              "cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm",
              selectedCategory === category
                ? "bg-olive text-white"
                : "border border-line bg-white text-ink hover:border-olive/50",
            )}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visibleItems.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-line bg-white"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left"
              >
                <div>
                  <span className="text-[11px] font-medium text-leaf uppercase">
                    {item.category}
                  </span>
                  <h3 className="mt-0.5 font-sans text-sm font-semibold text-ink sm:text-base">
                    {item.question}
                  </h3>
                </div>
                <ChevronDown
                  className={cn(
                    "size-5 shrink-0 text-olive transition-transform duration-200",
                    isOpen && "rotate-180",
                  )}
                  aria-hidden
                />
              </button>

              {isOpen && (
                <div className="border-t border-line/70 px-6 py-4 text-sm leading-relaxed text-ink-muted">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
