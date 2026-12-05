"use client";

import { useEffect, useRef, type JSX } from "react";
import { useInView, useMotionValueEvent, useSpring } from "motion/react";
import { formatCompact, formatINR, formatInt } from "@/lib/format";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

export type NumberFormat = "int" | "inr" | "compact" | "plain";

const FORMATTERS: Record<NumberFormat, (n: number) => string> = {
  int: formatInt,
  inr: formatINR,
  compact: formatCompact,
  plain: (n) => String(Math.round(n)),
};

interface AnimatedNumberProps {
  value: number;
  format?: NumberFormat;
  /** Count up from 0 the first time it scrolls into view. Off for numbers already on screen at load. */
  countUp?: boolean;
  className?: string;
}

/** Tweens to `value` with a spring. Server HTML already holds the final number. */
export function AnimatedNumber({ value, format = "int", countUp = true, className }: AnimatedNumberProps): JSX.Element {
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(!countUp);
  const target = useRef(value);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = usePrefersReducedMotion();
  const mv = useSpring(value, { stiffness: 90, damping: 22, restDelta: 0.5 });
  const fmt = FORMATTERS[format];

  useEffect(() => {
    target.current = value;
    if (reduced) {
      mv.jump(value);
      return;
    }
    if (!started.current) {
      if (!inView) return;
      started.current = true;
      mv.jump(0);
    }
    mv.set(value);
  }, [value, inView, reduced, mv]);

  useMotionValueEvent(mv, "change", (v) => {
    // Within a unit of the target, print the exact value so a settling spring never rounds short.
    const shown = Math.abs(v - target.current) < 1 ? target.current : v;
    if (ref.current) ref.current.textContent = fmt(shown);
  });
  useMotionValueEvent(mv, "animationComplete", () => {
    if (ref.current) ref.current.textContent = fmt(target.current);
  });

  return (
    <span ref={ref} className={className}>
      {fmt(value)}
    </span>
  );
}
