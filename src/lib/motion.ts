import type { Transition } from "motion/react";

export const spring = {
  snappy: { type: "spring", stiffness: 400, damping: 30 },
  soft: { type: "spring", stiffness: 180, damping: 24 },
  cursor: { stiffness: 500, damping: 28, mass: 0.4 },
} as const satisfies Record<string, Transition | { stiffness: number; damping: number; mass: number }>;

export const ease = {
  out: [0.16, 1, 0.3, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

export const dur = {
  fast: 0.18,
  base: 0.4,
  slow: 0.9,
} as const;

export function stagger(step = 0.06, delay = 0): Transition {
  return { staggerChildren: step, delayChildren: delay };
}
