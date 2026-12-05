"use client";

import { useRef, useState, type JSX } from "react";
import { motion, useTransform } from "motion/react";
import { Plus, SlidersHorizontal } from "lucide-react";
import { ProductArt } from "./ProductArt";
import { useSound } from "@/hooks/useSound";
import { useTilt } from "@/hooks/useTilt";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { MAX_LINE_QTY } from "@/lib/pricing";
import { useCartStore } from "@/store/useCartStore";
import { useUiStore } from "@/store/useUiStore";
import type { Product, ProductBadge } from "@/types/store";

const BADGES: Record<ProductBadge, { label: string; className: string }> = {
  flagship: { label: "Flagship", className: "bg-volt text-void" },
  new: { label: "New", className: "border border-volt/50 text-volt" },
  "low-stock": { label: "Low stock", className: "border border-status-held/50 text-status-held" },
};

/** 3D-tilt tile with a holographic sheen, quick specs on hover (or a Specs toggle on touch) and add to cart. */
export function ProductCard({ product }: { product: Product }): JSX.Element {
  const ref = useRef<HTMLElement>(null);
  const { rotateX, rotateY, handlers, enabled } = useTilt(ref, 10);
  const [specsOpen, setSpecsOpen] = useState(false);
  const add = useCartStore((s) => s.add);
  const toast = useUiStore((s) => s.toast);
  const play = useSound();
  const badge = product.badge ? BADGES[product.badge] : null;
  // overflow + backdrop-filter flatten 3D, so the art "floats" via a tilt-driven parallax offset instead of translateZ.
  const artX = useTransform(rotateY, (v) => v * 1.4);
  const artY = useTransform(rotateX, (v) => v * -1.4);

  const onAdd = () => {
    const before = useCartStore.getState().items.find((i) => i.productId === product.id)?.qty ?? 0;
    const qty = add(product.id);
    if (before >= MAX_LINE_QTY) {
      play("error");
      toast({ tone: "error", title: "Limit reached", body: `Max ${MAX_LINE_QTY} per item per order` });
      return;
    }
    play("select");
    toast({ tone: "success", title: "Added to cart", body: `${product.name} · qty ${qty}` });
  };

  return (
    <div className="h-full [perspective:900px]">
      <motion.article
        ref={ref}
        {...handlers}
        style={enabled ? { rotateX, rotateY } : undefined}
        className="group glass relative flex h-full flex-col overflow-hidden rounded-card"
        aria-label={`${product.brand} ${product.name}, ${formatINR(product.price)}`}
      >
        <div className="relative overflow-hidden" data-cursor="view">
          <div className="bg-gradient-to-b from-graphite to-carbon p-4">
            <motion.div style={enabled ? { x: artX, y: artY, scale: 1.04 } : undefined}>
              <ProductArt id={product.id} category={product.category} accent={product.accent} />
            </motion.div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-color-dodge transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(circle at var(--mx, 50%) var(--my, 50%), rgba(0,210,255,0.45), rgba(123,92,255,0.25) 30%, transparent 60%)",
            }}
          />
          {badge ? (
            <span className={cn("label absolute top-3 left-3 rounded-chip px-2 py-1 !tracking-[0.14em]", badge.className)}>
              {badge.label}
            </span>
          ) : null}

          <div
            className={cn(
              "absolute inset-x-0 bottom-0 translate-y-full bg-void/90 p-4 backdrop-blur-md transition-transform duration-300 ease-[var(--ease-out-expo)]",
              "[@media(hover:hover)]:group-hover:translate-y-0 group-focus-within:translate-y-0",
              specsOpen && "translate-y-0",
            )}
          >
            <p className="label text-volt">Quick specs</p>
            <ul className="mt-2 space-y-1 font-mono text-xs text-ink/90">
              {product.specs.map((spec) => (
                <li key={spec} className="flex gap-2">
                  <span className="text-volt" aria-hidden="true">
                    ▸
                  </span>
                  {spec}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-4 border-t border-line p-4">
          <div>
            <p className="label text-mute">{product.brand}</p>
            <h3 className="mt-1 text-lg leading-tight font-bold">{product.name}</h3>
          </div>
          <div className="mt-auto flex items-center justify-between gap-2">
            <p className="font-mono text-lg font-semibold tabular-nums">{formatINR(product.price)}</p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSpecsOpen((o) => !o)}
                aria-pressed={specsOpen}
                aria-label={`${specsOpen ? "Hide" : "Show"} specs for ${product.name}`}
                className="grid size-10 place-items-center rounded-full border border-line text-mute transition-colors hover:text-ink [@media(hover:hover)]:hidden"
              >
                <SlidersHorizontal className="size-4" />
              </button>
              <button
                type="button"
                onClick={onAdd}
                onPointerEnter={() => play("tick")}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-volt pr-4 pl-3 text-sm font-semibold text-void transition-colors hover:bg-ink"
                aria-label={`Add ${product.name} to cart`}
              >
                <Plus className="size-4" /> Add
              </button>
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}
