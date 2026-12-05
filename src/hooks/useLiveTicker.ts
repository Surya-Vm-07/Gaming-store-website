import { useEffect } from "react";
import { useArenaStore } from "@/store/useArenaStore";

/** Every interval, flips one walk-in rig so the floor feels live. Pauses while the tab is hidden. */
export function useLiveTicker(intervalMs = 7000): void {
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const state = useArenaStore.getState();
      if (state.ready) state.tickLive(Date.now());
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
}
