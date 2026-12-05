"use client";

import type { JSX } from "react";
import { motion } from "motion/react";
import { Trash2 } from "lucide-react";
import { ProductArt } from "./ProductArt";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { formatINR } from "@/lib/format";
import { spring } from "@/lib/motion";
import { MAX_LINE_QTY } from "@/lib/pricing";
import { useCartStore } from "@/store/useCartStore";
import type { Product } from "@/types/store";

/** Thumbnail, name, unit price, 1–10 stepper, line total and remove. */
export function CartLine({ product, qty }: { product: Product; qty: number }): JSX.Element {
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 48, transition: { duration: 0.2 } }}
      transition={spring.soft}
      className="flex gap-4 border-b border-line py-4 last:border-b-0"
    >
      <div className="w-20 shrink-0 overflow-hidden rounded-input border border-line bg-graphite">
        <ProductArt id={`line-${product.id}`} category={product.category} accent={product.accent} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="label text-mute">{product.brand}</p>
            <p className="truncate font-semibold">{product.name}</p>
          </div>
          <button
            type="button"
            onClick={() => remove(product.id)}
            className="grid size-8 shrink-0 place-items-center rounded-full text-mute transition-colors hover:bg-graphite hover:text-status-held"
            aria-label={`Remove ${product.name}`}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <QuantityStepper
            size="sm"
            value={qty}
            min={1}
            max={MAX_LINE_QTY}
            onChange={(n) => setQty(product.id, n)}
            label={`${product.name} quantity`}
          />
          <div className="text-right font-mono">
            <p className="text-sm font-semibold">{formatINR(product.price * qty)}</p>
            {qty > 1 ? <p className="text-[11px] text-mute">{formatINR(product.price)} each</p> : null}
          </div>
        </div>
      </div>
    </motion.li>
  );
}
