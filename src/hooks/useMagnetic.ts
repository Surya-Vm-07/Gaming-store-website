import { useEffect, type RefObject } from "react";
import { useMotionValue, useSpring, type MotionValue } from "motion/react";
import { spring } from "@/lib/motion";
import { useFinePointer, usePrefersReducedMotion } from "./useMediaQuery";

const MAX_OFFSET = 14;
const REACH = 24;

/** Pulls an element toward the pointer while it is within its box + 24px. Inert on touch. */
export function useMagnetic(
  ref: RefObject<HTMLElement | null>,
  strength = 0.35,
): { x: MotionValue<number>; y: MotionValue<number> } {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, spring.snappy);
  const y = useSpring(rawY, spring.snappy);

  useEffect(() => {
    const el = ref.current;
    if (!el || !fine || reduced) return;
    const clamp = (v: number) => Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, v));

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const inside =
        e.clientX > r.left - REACH &&
        e.clientX < r.right + REACH &&
        e.clientY > r.top - REACH &&
        e.clientY < r.bottom + REACH;
      if (!inside) {
        rawX.set(0);
        rawY.set(0);
        return;
      }
      rawX.set(clamp((e.clientX - (r.left + r.width / 2)) * strength));
      rawY.set(clamp((e.clientY - (r.top + r.height / 2)) * strength));
    };
    const reset = () => {
      rawX.set(0);
      rawY.set(0);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", reset);
    };
  }, [ref, fine, reduced, strength, rawX, rawY]);

  return { x, y };
}
