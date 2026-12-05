"use client";

import { useMemo, useState, type JSX } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CategoryTabs, isCategory } from "./CategoryTabs";
import { ProductGrid } from "./ProductGrid";
import { SortSelect } from "./SortSelect";
import { StoreSpotlight } from "./StoreSpotlight";
import { PRODUCTS } from "@/data/products";
import type { CategoryFilter, Product, SortKey } from "@/types/store";

function sortProducts(list: readonly Product[], sort: SortKey): Product[] {
  const out = [...list];
  switch (sort) {
    case "price-asc":
      return out.sort((a, b) => a.price - b.price);
    case "price-desc":
      return out.sort((a, b) => b.price - a.price);
    case "newest":
      return out.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt));
    case "featured":
      return out.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}

/** Store orchestrator: category from ?cat=, local sort state, spotlight + filter row + grid. */
export function StoreExperience(): JSX.Element {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const catParam = params.get("cat");
  const category: CategoryFilter = isCategory(catParam) ? catParam : "all";
  const [sort, setSort] = useState<SortKey>("featured");

  const products = useMemo(
    () => sortProducts(category === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === category), sort),
    [category, sort],
  );

  const setCategory = (next: CategoryFilter) =>
    router.replace(next === "all" ? pathname : `${pathname}?cat=${next}`, { scroll: false });

  return (
    <div className="container-x space-y-14 pb-24 md:space-y-20 md:pb-36">
      <StoreSpotlight />
      <section aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="sr-only">
          Catalog
        </h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CategoryTabs value={category} onChange={setCategory} />
          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <p className="font-mono text-xs text-mute">
              {products.length} {products.length === 1 ? "item" : "items"}
            </p>
            <SortSelect value={sort} onChange={setSort} />
          </div>
        </div>
        <div className="mt-8">
          <ProductGrid products={products} />
        </div>
        <p className="mt-10 text-center font-mono text-xs text-mute">
          All prices include 18% GST · Free shipping over ₹10,000 · Pick up at the arena front desk
        </p>
      </section>
    </div>
  );
}
