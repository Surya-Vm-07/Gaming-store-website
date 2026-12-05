"use client";

import type { JSX } from "react";
import { SegmentedTabs, type TabOption } from "@/components/ui/SegmentedTabs";
import { CATEGORY_LABELS, PRODUCTS } from "@/data/products";
import type { Category, CategoryFilter } from "@/types/store";

const CATEGORIES: readonly Category[] = ["gpu", "keyboard", "mouse", "monitor"];

const OPTIONS: readonly TabOption<CategoryFilter>[] = [
  { value: "all", label: "All", count: PRODUCTS.length },
  ...CATEGORIES.map((c) => ({
    value: c,
    label: CATEGORY_LABELS[c],
    count: PRODUCTS.filter((p) => p.category === c).length,
  })),
];

export function isCategory(value: string | null): value is Category {
  return CATEGORIES.includes(value as Category);
}

/** All / GPUs / Keyboards / Mice / Monitors with item counts. */
export function CategoryTabs({ value, onChange }: { value: CategoryFilter; onChange: (c: CategoryFilter) => void }): JSX.Element {
  return <SegmentedTabs options={OPTIONS} value={value} onChange={onChange} layoutId="store-tab" label="Product category" />;
}
