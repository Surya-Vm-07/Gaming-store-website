"use client";

import type { JSX } from "react";
import { motion } from "motion/react";
import { DURATIONS } from "@/data/zones";
import { useSound } from "@/hooks/useSound";
import { cn } from "@/lib/cn";
import { spring } from "@/lib/motion";
import type { DurationId } from "@/types/arena";

/** 1h / 2h / 3h / 5h / Night Pass (8h flat). The active chip slides via layoutId. */
export function DurationPicker({ value, onChange }: { value: DurationId; onChange: (id: DurationId) => void }): JSX.Element {
  const play = useSound();
  return (
    <fieldset>
      <legend className="label text-mute">Duration</legend>
      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Duration">
        {DURATIONS.map((d) => {
          const active = d.id === value;
          return (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                if (active) return;
                play("select");
                onChange(d.id);
              }}
              className={cn(
                "relative h-10 rounded-full border px-4 font-mono text-sm transition-colors",
                active ? "border-transparent text-void" : "border-line text-ink hover:border-volt/50",
              )}
            >
              {active ? (
                <motion.span layoutId="duration-chip" className="absolute inset-0 rounded-full bg-volt" transition={spring.snappy} aria-hidden="true" />
              ) : null}
              <span className="relative">
                {d.label}
                {d.flat ? <span className={cn("ml-1.5 text-[10px]", active ? "text-void/70" : "text-mute")}>8h flat</span> : null}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
