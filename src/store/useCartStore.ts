import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";
import { PRODUCTS } from "@/data/products";
import { cartTotals, MAX_LINE_QTY } from "@/lib/pricing";
import type { CartItem, CartTotals } from "@/types/store";

interface CartState {
  items: CartItem[];
  /** Returns the quantity of that line after the add (capped at MAX_LINE_QTY). */
  add: (productId: string, qty?: number) => number;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const clampQty = (qty: number): number => Math.min(MAX_LINE_QTY, Math.max(1, Math.round(qty)));

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (productId, qty = 1) => {
        const existing = get().items.find((i) => i.productId === productId);
        const nextQty = clampQty((existing?.qty ?? 0) + qty);
        set((state) => ({
          items: existing
            ? state.items.map((i) => (i.productId === productId ? { ...i, qty: nextQty } : i))
            : [...state.items, { productId, qty: nextQty }],
        }));
        return nextQty;
      },
      setQty: (productId, qty) =>
        set((state) => ({
          items: state.items.map((i) => (i.productId === productId ? { ...i, qty: clampQty(qty) } : i)),
        })),
      remove: (productId) => set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "nx-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      skipHydration: true,
    },
  ),
);

export function useCartCount(): number {
  return useCartStore((state) => state.items.reduce((n, i) => n + i.qty, 0));
}

export function useCartTotals(): CartTotals {
  return useCartStore(useShallow((state) => cartTotals(state.items, PRODUCTS)));
}
