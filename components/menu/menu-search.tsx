"use client";

import { Search, X } from "lucide-react";
import { t } from "@/content";

interface MenuSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function MenuSearch({ value, onChange }: MenuSearchProps) {
  return (
    <div role="search" className="relative md:max-w-md">
      <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.menu.searchPlaceholder}
        aria-label={t.menu.searchLabel}
        enterKeyHint="search"
        className="h-12 w-full rounded-xl border border-input bg-card pl-12 pr-12 text-base shadow-soft outline-none transition-shadow placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/30 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={t.menu.clearSearch}
          className="absolute right-0.5 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground"
        >
          <X className="size-5" aria-hidden />
        </button>
      )}
    </div>
  );
}
