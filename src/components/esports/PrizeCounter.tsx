"use client";

import type { JSX } from "react";
import { Trophy } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { cn } from "@/lib/cn";

/** Prize pool that counts up from 0 in INR the first time it scrolls into view. */
export function PrizeCounter({ amount, className }: { amount: number; className?: string }): JSX.Element {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Trophy className="size-5 text-status-held" aria-hidden="true" />
      <div>
        <p className="label text-mute">Prize pool</p>
        <p className="font-mono text-xl font-semibold text-ink tabular-nums">
          <AnimatedNumber value={amount} format="inr" />
        </p>
      </div>
    </div>
  );
}
