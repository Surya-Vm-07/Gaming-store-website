"use client";

import type { JSX } from "react";
import { ChevronDown } from "lucide-react";
import type { SortKey } from "@/types/store";

const SORTS: readonly { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low → high" },
  { value: "price-desc", label: "Price: high → low" },
  { value: "newest", label: "Newest" },
];

export function isSortKey(value: string): value is SortKey {
  return SORTS.some((s) => s.value === value);
}

/** Native <select> styled as glass, so keyboard and screen readers get the platform control. */
export function SortSelect({ value, onChange }: { value: SortKey; onChange: (s: SortKey) => void }): JSX.Element {
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Sort products</span>
      <select
        value={value}
        onChange={(e) => {
          if (isSortKey(e.target.value)) onChange(e.target.value);
        }}
        className="glass h-11 appearance-none rounded-full pr-11 pl-5 text-sm font-medium text-ink outline-none focus-visible:border-volt"
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value} className="bg-carbon text-ink">
            {s.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 size-4 text-mute" aria-hidden="true" />
    </label>
  );
}
