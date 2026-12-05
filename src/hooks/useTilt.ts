import { useCallback, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { useMotionValue, useSpring, type MotionValue } from "motion/react";
import { spring } from "@/lib/motion";
import { useFinePointer, usePrefersReducedMotion } from "./useMediaQuery";

export interface Tilt {
  rotateX: MotionValue<number>;
  rotateY: MotionValue<number>;
  /** Spread onto the tilting element. */
  handlers: {
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerLeave: () => void;
  };
  enabled: boolean;
}

/** Maps pointer position to ±max degrees and writes --mx/--my (0–100%) for the sheen layer. */
export function useTilt(ref: RefObject<HTMLElement | null>, max = 10): Tilt {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, spring.snappy);
  const rotateY = useSpring(ry, spring.snappy);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const el = ref.current;
      if (!el || !enabled) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      ry.set((px - 0.5) * 2 * max);
      rx.set(-(py - 0.5) * 2 * max);
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    },
    [ref, enabled, max, rx, ry],
  );

  const onPointerLeave = useCallback(() => {
    rx.set(0);
    ry.set(0);
  }, [rx, ry]);

  return { rotateX, rotateY, handlers: { onPointerMove, onPointerLeave }, enabled };
}
