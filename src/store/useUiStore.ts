import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { randomCode } from "@/lib/format";
import type { Toast } from "@/types/ui";

interface UiState {
  cartOpen: boolean;
  menuOpen: boolean;
  /** Number of open overlays; scroll is locked while > 0 so stacked overlays work. */
  lockCount: number;
  audioEnabled: boolean;
  toasts: Toast[];
  openCart: () => void;
  closeCart: () => void;
  setMenu: (open: boolean) => void;
  lock: () => void;
  unlock: () => void;
  toggleAudio: () => void;
  toast: (toast: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      cartOpen: false,
      menuOpen: false,
      lockCount: 0,
      audioEnabled: false,
      toasts: [],
      openCart: () => set({ cartOpen: true, menuOpen: false }),
      closeCart: () => set({ cartOpen: false }),
      setMenu: (open) => set({ menuOpen: open }),
      lock: () => set((s) => ({ lockCount: s.lockCount + 1 })),
      unlock: () => set((s) => ({ lockCount: Math.max(0, s.lockCount - 1) })),
      toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
      toast: (toast) => set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id: randomCode(8) }] })),
      dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    }),
    {
      name: "nx-ui",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ audioEnabled: state.audioEnabled }),
      skipHydration: true,
    },
  ),
);

export function useScrollLocked(): boolean {
  return useUiStore((state) => state.lockCount > 0);
}
