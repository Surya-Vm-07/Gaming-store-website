import { useCallback } from "react";
import { playSound } from "@/lib/audio";
import { useUiStore } from "@/store/useUiStore";
import type { SoundName } from "@/types/ui";

/** Stable play() that stays silent unless the user turned audio on. */
export function useSound(): (name: SoundName) => void {
  return useCallback((name: SoundName) => {
    if (useUiStore.getState().audioEnabled) playSound(name);
  }, []);
}
