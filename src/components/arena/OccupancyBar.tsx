"use client";

import type { JSX } from "react";
import { ZONES } from "@/data/zones";
import { cn } from "@/lib/cn";
import { useZoneCounts } from "@/store/useArenaStore";
import type { Zone, ZoneId } from "@/types/arena";

function Meter({ zone, dimmed }: { zone: Zone; dimmed: boolean }): JSX.Element {
  const { free, busy, held, total } = useZoneCounts(zone.id);
  const busyF = total ? busy / total : 0;
  const takenF = total ? (busy + held) / total : 0;
  return (
    <div className={cn("min-w-0 transition-opacity duration-300", dimmed && "opacity-40")}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="truncate text-sm font-semibold">{zone.name}</p>
        <p className="font-mono text-xs text-mute tabular-nums">
          <span className="text-volt">{free}</span> free
        </p>
      </div>
      <div
        className="relative mt-2 h-2 overflow-hidden rounded-full bg-status-free/80"
        role="img"
        aria-label={`${zone.name}: ${busy} in game, ${held} reserved, ${free} free of ${total}`}
      >
        <div
          className="absolute inset-0 origin-left bg-status-held transition-transform duration-700 ease-[var(--ease-out-expo)]"
          style={{ transform: `scaleX(${takenF})` }}
        />
        <div
          className="absolute inset-0 origin-left bg-status-busy transition-transform duration-700 ease-[var(--ease-out-expo)]"
          style={{ transform: `scaleX(${busyF})` }}
        />
      </div>
      <p className="mt-1.5 font-mono text-[11px] text-mute tabular-nums">
        {busy} in-game · {held} held · {total} total
      </p>
    </div>
  );
}

/** Per-zone load meter: in-game, reserved and free segments animated with scaleX. */
export function OccupancyBar({ zone }: { zone: ZoneId | "all" }): JSX.Element {
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      {ZONES.map((z) => (
        <Meter key={z.id} zone={z} dimmed={zone !== "all" && zone !== z.id} />
      ))}
    </div>
  );
}
