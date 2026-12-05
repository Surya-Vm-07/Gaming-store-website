import { useSyncExternalStore } from "react";

const subscribe = (): (() => void) => () => {};

/** False during SSR and hydration, true afterwards. Gates values that only exist in the browser. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
