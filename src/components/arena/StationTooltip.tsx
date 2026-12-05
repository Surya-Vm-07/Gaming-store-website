"use client";

import type { JSX } from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { ZONE_BY_ID } from "@/data/zones";
import { useNow } from "@/hooks/useCountdown";
import { cn } from "@/lib/cn";
import { formatDuration, formatINR } from "@/lib/format";
import type { Rect, Station } from "@/types/arena";

const W = 260;
const EST_H = 236;
const GAP = 12;

const STATUS = {
  available: { label: "Available", className: "text-status-free" },
  "in-game": { label: "In-game", className: "text-status-busy" },
  reserved: { label: "Reserved", className: "text-status-held" },
} as const;

interface StationTooltipProps {
  station: Station;
  /** Station rect relative to the map container. */
  anchor: Rect;
  containerWidth: number;
  /** Touch: the tooltip is pinned and carries its own Book button. */
  pinned: boolean;
  onBook: () => void;
}

/** Floating HUD anchored to the station's rect (not the pointer); flips below when there is no room above. */
export function StationTooltip({ station, anchor, containerWidth, pinned, onBook }: StationTooltipProps): JSX.Element {
  const now = useNow();
  const zone = ZONE_BY_ID[station.zone];
  const status = STATUS[station.status];
  const cx = anchor.x + anchor.w / 2;
  const left = Math.max(4, Math.min(cx - W / 2, containerWidth - W - 4));
  const below = anchor.y < EST_H + GAP;
  const top = below ? anchor.y + anchor.h + GAP : anchor.y - GAP;
  const freeIn = station.freeAt && now ? Math.max(1, Math.round((station.freeAt - now) / 60_000)) : null;
  const { specs } = station;

  return (
    <div
      className={cn("absolute z-20", pinned ? "pointer-events-auto" : "pointer-events-none")}
      style={{ left, top, width: W, transform: below ? undefined : "translateY(-100%)" }}
      data-station-tooltip
    >
    <motion.div
      role="tooltip"
      initial={{ opacity: 0, y: below ? -6 : 6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ type: "spring", stiffness: 500, damping: 34 }}
      className="rounded-input border border-line bg-carbon/95 p-4 shadow-2xl shadow-black/60 backdrop-blur-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-lg leading-none font-semibold">{station.id}</p>
          <p className="label mt-1.5 text-mute">{zone.name}</p>
        </div>
        <div className="text-right">
          <p className={cn("label font-semibold", status.className)}>
            {station.status === "reserved" ? "◌ " : "● "}
            {status.label}
          </p>
          {station.status !== "available" && freeIn !== null ? (
            <p className="mt-1 font-mono text-[11px] text-mute">free in {formatDuration(freeIn)}</p>
          ) : null}
        </div>
      </div>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-line pt-3 font-mono text-[11px]">
        <dt className="text-mute">GPU</dt>
        <dd className="text-ink">{specs.gpu}</dd>
        <dt className="text-mute">CPU</dt>
        <dd className="text-ink">{specs.cpu}</dd>
        <dt className="text-mute">Display</dt>
        <dd className="text-ink">
          {specs.display} · {specs.refreshHz}Hz
        </dd>
        <dt className="text-mute">Kit</dt>
        <dd className="text-ink">{specs.peripherals.join(", ")}</dd>
      </dl>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
        <p className="font-mono text-sm">
          <span className="font-semibold text-ink">{formatINR(zone.ratePerHour)}</span>
          <span className="text-mute">/hr</span>
        </p>
        {pinned && station.status === "available" ? (
          <button
            type="button"
            onClick={onBook}
            className="inline-flex h-9 items-center gap-1 rounded-full bg-volt px-4 text-xs font-semibold text-void"
          >
            Book <ArrowUpRight className="size-3.5" />
          </button>
        ) : station.status === "available" ? (
          <span className="label text-volt">Click to book</span>
        ) : null}
      </div>
    </motion.div>
    </div>
  );
}
