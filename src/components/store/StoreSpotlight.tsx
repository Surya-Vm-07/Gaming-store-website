"use client";

import type { JSX } from "react";
import dynamic from "next/dynamic";
import { Hand, Plus } from "lucide-react";
import { CanvasFallback } from "@/components/three/CanvasFallback";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { FLAGSHIP_ID, getProduct } from "@/data/products";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { useWebGLTier } from "@/hooks/useWebGLTier";
import { ProductArt } from "./ProductArt";
import { useSound } from "@/hooks/useSound";
import { formatINR } from "@/lib/format";
import { MAX_LINE_QTY } from "@/lib/pricing";
import { useCartStore } from "@/store/useCartStore";
import { useUiStore } from "@/store/useUiStore";

const GpuShowcaseCanvas = dynamic(() => import("@/components/three/GpuShowcaseCanvas"), {
  ssr: false,
  loading: () => <CanvasFallback />,
});

const flagship = getProduct(FLAGSHIP_ID);

/** Flagship band: drag-to-rotate procedural GPU beside its specs, price and Add to cart. */
export function StoreSpotlight(): JSX.Element | null {
  const reduced = usePrefersReducedMotion();
  const tier = useWebGLTier();
  const add = useCartStore((s) => s.add);
  const toast = useUiStore((s) => s.toast);
  const play = useSound();
  if (!flagship) return null;

  const onAdd = () => {
    const before = useCartStore.getState().items.find((i) => i.productId === flagship.id)?.qty ?? 0;
    const qty = add(flagship.id);
    if (before >= MAX_LINE_QTY) {
      play("error");
      toast({ tone: "error", title: "Limit reached", body: `Max ${MAX_LINE_QTY} per item per order` });
      return;
    }
    play("select");
    toast({ tone: "success", title: "Added to cart", body: `${flagship.name} · qty ${qty}` });
  };

  return (
    <GlassPanel as="section" glow className="relative overflow-hidden" aria-labelledby="spotlight-title">
      <div className="pointer-events-none absolute -bottom-32 left-1/4 h-80 w-[40rem] max-w-full rounded-full bg-deep/25 blur-[120px]" aria-hidden="true" />
      <div className="relative grid lg:grid-cols-[1.15fr_1fr]">
        {tier === "hardware" ? (
          <div className="relative aspect-[4/3] min-h-[260px] cursor-grab active:cursor-grabbing lg:aspect-auto lg:min-h-[460px]" data-cursor="default">
            <GpuShowcaseCanvas reducedMotion={reduced} />
            <p className="label pointer-events-none absolute bottom-4 left-5 inline-flex items-center gap-2 text-mute">
              <Hand className="size-3.5" aria-hidden="true" /> Drag to rotate
            </p>
          </div>
        ) : (
          <div className="relative grid aspect-[4/3] min-h-[260px] place-items-center p-8 lg:aspect-auto lg:min-h-[460px]">
            {tier === "pending" ? (
              <CanvasFallback />
            ) : (
              <ProductArt id={flagship.id} category={flagship.category} accent={flagship.accent} className="w-full max-w-md" />
            )}
          </div>
        )}
        <div className="flex flex-col justify-center gap-6 border-t border-line p-6 md:p-10 lg:border-t-0 lg:border-l">
          <div>
            <p className="label text-volt">Flagship · {flagship.brand}</p>
            <h2 id="spotlight-title" className="mt-3 text-h2 font-bold uppercase">
              {flagship.name}
            </h2>
          </div>
          <ul className="grid grid-cols-2 gap-3 font-mono text-xs">
            {flagship.specs.map((spec) => (
              <li key={spec} className="rounded-input border border-line bg-void/50 px-3 py-2.5 text-ink/90">
                {spec}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <div>
              <p className="label text-mute">Price incl. GST</p>
              <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">{formatINR(flagship.price)}</p>
            </div>
            <MagneticButton onClick={onAdd} aria-label={`Add ${flagship.name} to cart`}>
              <Plus className="size-4" /> Add to cart
            </MagneticButton>
          </div>
        </div>
      </div>
    </GlassPanel>
  );
}
