"use client";

import type { JSX } from "react";
import Link from "next/link";
import { AnimatePresence } from "motion/react";
import { ShoppingBag, Truck } from "lucide-react";
import { CartLine } from "./CartLine";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Drawer } from "@/components/ui/Drawer";
import { getProduct } from "@/data/products";
import { useSound } from "@/hooks/useSound";
import { formatINR, randomCode } from "@/lib/format";
import { FREE_SHIP_MIN } from "@/lib/pricing";
import { useCartStore, useCartTotals } from "@/store/useCartStore";
import { useUiStore } from "@/store/useUiStore";

/** Cart: animated lines, subtotal, shipping (free at ₹10,000), total. "Reserve for pickup" clears and issues a code. */
export function CartDrawer(): JSX.Element {
  const open = useUiStore((s) => s.cartOpen);
  const close = useUiStore((s) => s.closeCart);
  const toast = useUiStore((s) => s.toast);
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const totals = useCartTotals();
  const play = useSound();

  const toFree = Math.max(0, FREE_SHIP_MIN - totals.subtotal);
  const progress = Math.min(1, totals.subtotal / FREE_SHIP_MIN);

  const reserve = () => {
    const code = `NX-${randomCode(5)}`;
    clear();
    close();
    play("success");
    toast({ tone: "success", title: "Reserved for pickup", body: `Order ${code} · ready in 2 hours at the front desk` });
  };

  return (
    <Drawer
      open={open}
      onClose={close}
      eyebrow={`${totals.count} ${totals.count === 1 ? "item" : "items"}`}
      title="Your cart"
      footer={
        items.length > 0 ? (
          <div className="space-y-4">
            <dl className="space-y-2 font-mono text-sm">
              <div className="flex justify-between text-mute">
                <dt>Subtotal</dt>
                <dd>
                  <AnimatedNumber value={totals.subtotal} format="inr" countUp={false} />
                </dd>
              </div>
              <div className="flex justify-between text-mute">
                <dt>Shipping</dt>
                <dd className={totals.shipping === 0 ? "text-volt" : undefined}>
                  {totals.shipping === 0 ? "Free" : formatINR(totals.shipping)}
                </dd>
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold text-ink">
                <dt>Total</dt>
                <dd>
                  <AnimatedNumber value={totals.total} format="inr" countUp={false} />
                </dd>
              </div>
            </dl>
            <p className="text-xs text-mute">Prices include 18% GST.</p>
            <button
              type="button"
              onClick={reserve}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-volt font-semibold text-void shadow-volt transition-colors hover:bg-ink"
            >
              Reserve for pickup
            </button>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <div className="grid h-full place-items-center py-16 text-center">
          <div>
            <div className="mx-auto grid size-16 place-items-center rounded-full border border-line text-mute">
              <ShoppingBag className="size-6" />
            </div>
            <p className="mt-5 font-semibold">Your cart is empty</p>
            <p className="mt-1 text-sm text-mute">GPUs, boards, mice and monitors are one tab away.</p>
            <Link
              href="/store"
              onClick={close}
              className="mt-6 inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-volt hover:text-volt"
            >
              Browse the store
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-2 rounded-input border border-line bg-graphite/60 p-3">
            <p className="flex items-center gap-2 text-xs text-mute">
              <Truck className="size-3.5 text-volt" aria-hidden="true" />
              {toFree > 0 ? (
                <span>
                  Add <span className="font-mono text-ink">{formatINR(toFree)}</span> for free shipping
                </span>
              ) : (
                <span className="text-volt">Free shipping unlocked</span>
              )}
            </p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-void" aria-hidden="true">
              <div
                className="h-full origin-left rounded-full bg-volt transition-transform duration-500"
                style={{ transform: `scaleX(${progress})` }}
              />
            </div>
          </div>
          <ul>
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const product = getProduct(item.productId);
                return product ? <CartLine key={item.productId} product={product} qty={item.qty} /> : null;
              })}
            </AnimatePresence>
          </ul>
        </>
      )}
    </Drawer>
  );
}
