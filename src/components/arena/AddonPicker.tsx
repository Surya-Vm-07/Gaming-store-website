"use client";

import type { JSX } from "react";
import { motion } from "motion/react";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ADDONS } from "@/data/addons";
import { useSound } from "@/hooks/useSound";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { spring } from "@/lib/motion";

interface AddonPickerProps {
  value: Readonly<Record<string, number>>;
  onChange: (addonId: string, qty: number) => void;
}

/** Per-unit extras use a stepper; per-session extras are a switch. */
export function AddonPicker({ value, onChange }: AddonPickerProps): JSX.Element {
  const play = useSound();
  return (
    <fieldset>
      <legend className="label text-mute">Add-ons</legend>
      <ul className="mt-3 divide-y divide-line rounded-input border border-line">
        {ADDONS.map((addon) => {
          const qty = value[addon.id] ?? 0;
          const Icon = addon.icon;
          const on = qty > 0;
          return (
            <li key={addon.id} className="flex items-center gap-3 px-3 py-2.5">
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-full border", on ? "border-volt/50 text-volt" : "border-line text-mute")}>
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{addon.name}</p>
                <p className="font-mono text-[11px] text-mute">
                  {formatINR(addon.price)} / {addon.unit}
                </p>
              </div>
              {addon.unit === "unit" ? (
                <QuantityStepper
                  size="sm"
                  value={qty}
                  min={0}
                  max={10}
                  label={addon.name}
                  onChange={(n) => {
                    play("select");
                    onChange(addon.id, n);
                  }}
                />
              ) : (
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={addon.name}
                  onClick={() => {
                    play("select");
                    onChange(addon.id, on ? 0 : 1);
                  }}
                  className={cn(
                    "relative h-7 w-12 shrink-0 rounded-full border transition-colors",
                    on ? "border-volt bg-volt/25" : "border-line bg-void",
                  )}
                >
                  <motion.span
                    className={cn("absolute top-1 left-1 size-[18px] rounded-full", on ? "bg-volt" : "bg-mute")}
                    animate={{ x: on ? 20 : 0 }}
                    transition={spring.snappy}
                  />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
