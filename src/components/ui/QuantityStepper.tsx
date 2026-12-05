"use client";

import { useState, type JSX } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { spring } from "@/lib/motion";

interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  label: string;
  size?: "sm" | "md";
}

/** −/+ control; the number flips up or down with the direction of change. */
export function QuantityStepper({ value, min = 0, max = 10, onChange, label, size = "md" }: QuantityStepperProps): JSX.Element {
  const [direction, setDirection] = useState<1 | -1>(1);
  const btn = cn(
    "grid place-items-center rounded-full text-mute transition-colors hover:bg-graphite hover:text-volt disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-mute",
    size === "sm" ? "size-7" : "size-9",
  );

  const change = (next: number) => {
    setDirection(next >= value ? 1 : -1);
    onChange(Math.min(max, Math.max(min, next)));
  };

  return (
    <div
      className="inline-flex items-center gap-1 rounded-full border border-line bg-void/60 p-0.5"
      role="group"
      aria-label={label}
    >
      <button type="button" className={btn} onClick={() => change(value - 1)} disabled={value <= min} aria-label={`Decrease ${label}`}>
        <Minus className="size-3.5" />
      </button>
      <span className="relative grid h-6 w-7 place-items-center overflow-hidden font-mono text-sm tabular-nums" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.span
            key={value}
            custom={direction}
            initial={{ y: direction * 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: direction * -14, opacity: 0 }}
            transition={spring.snappy}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <button type="button" className={btn} onClick={() => change(value + 1)} disabled={value >= max} aria-label={`Increase ${label}`}>
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
