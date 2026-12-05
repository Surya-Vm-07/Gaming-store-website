"use client";

import type { JSX } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ProductCard } from "./ProductCard";
import { spring } from "@/lib/motion";
import type { Product } from "@/types/store";

/** popLayout + layout cards, so filtering and sorting reflow smoothly instead of jumping. */
export function ProductGrid({ products }: { products: readonly Product[] }): JSX.Element {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3 xl:grid-cols-4" aria-live="polite">
      <AnimatePresence mode="popLayout" initial={false}>
        {products.map((product) => (
          <motion.li
            key={product.id}
            layout
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
            transition={spring.soft}
          >
            <ProductCard product={product} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
