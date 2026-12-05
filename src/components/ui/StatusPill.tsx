"use client";

import type { JSX, ReactNode } from "react";
import { AnimatedNumber } from "./AnimatedNumber";
import { cn } from "@/lib/cn";
import { STATION_COUNT } from "@/data/stations";
import { useZoneCounts } from "@/store/useArenaStore";

type Tone = "volt" | "ultra" | "amber" | "mute";

const DOT: Record<Tone, string> = {
  volt: "bg-volt",
  ultra: "bg-ultra",
  amber: "bg-status-held",
  mute: "bg-mute",
};

interface StatusPillProps {
  variant?: "live" | "static";
  tone?: Tone;
  children?: ReactNode;
  className?: string;
}

function Dot({ tone }: { tone: Tone }): JSX.Element {
  return (
    <span className="relative inline-flex size-2" aria-hidden="true">
      <span className={cn("absolute inset-0 rounded-full animate-pulse-dot", DOT[tone])} />
      <span className={cn("relative inline-flex size-2 rounded-full", DOT[tone])} />
    </span>
  );
}

function LiveCount(): JSX.Element {
  const { free, total } = useZoneCounts();
  const active = total - free;
  return (
    <span aria-label={`${active} of ${STATION_COUNT} rigs active, 360 hertz panels`}>
      <AnimatedNumber value={active} countUp={false} />/{STATION_COUNT} RIGS ACTIVE • 360HZ
    </span>
  );
}

/** Pulsing dot + mono text. The live variant reads occupancy from the arena store. */
export function StatusPill({ variant = "static", tone = "volt", children, className }: StatusPillProps): JSX.Element {
  return (
    <span
      className={cn(
        "glass inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-ink uppercase",
        className,
      )}
    >
      <Dot tone={tone} />
      {variant === "live" ? <LiveCount /> : children}
    </span>
  );
}
