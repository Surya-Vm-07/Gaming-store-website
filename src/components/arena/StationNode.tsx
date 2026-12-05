"use client";

import { memo, useRef, type JSX, type KeyboardEvent } from "react";
import { ZONE_BY_ID } from "@/data/zones";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import type { Station } from "@/types/arena";

const STATUS_TEXT: Record<Station["status"], string> = {
  available: "available",
  "in-game": "in game",
  reserved: "reserved",
};

const FILL: Record<Station["status"], string> = {
  available: "var(--color-status-free)",
  "in-game": "var(--color-status-busy)",
  reserved: "var(--color-status-held)",
};

export type StationInput = "mouse" | "touch" | "keyboard";

interface StationNodeProps {
  station: Station;
  hovered: boolean;
  dimmed: boolean;
  mine: boolean;
  onHover: (id: string | null, el: SVGGElement | null, input: StationInput) => void;
  onActivate: (id: string, input: StationInput, el: SVGGElement | null) => void;
}

/** One rig: desk + monitor glyph, status fill, pulse ring while in-game, dashed outline while held. */
function StationNodeImpl({ station, hovered, dimmed, mine, onHover, onActivate }: StationNodeProps): JSX.Element {
  const ref = useRef<SVGGElement>(null);
  const lastPointer = useRef<StationInput>("mouse");
  const zone = ZONE_BY_ID[station.zone];
  const fill = FILL[station.status];
  const available = station.status === "available";
  const label = `${station.id}, ${zone.name}, ${STATUS_TEXT[station.status]}${mine ? ", your booking" : ""}, ${formatINR(zone.ratePerHour)} per hour`;

  const onKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onActivate(station.id, "keyboard", ref.current);
    }
  };

  return (
    <g
      ref={ref}
      role="button"
      tabIndex={dimmed ? -1 : 0}
      aria-label={label}
      aria-disabled={!available || undefined}
      data-station={station.id}
      data-cursor={available ? "book" : "link"}
      className={cn("outline-none transition-opacity duration-500", dimmed && "opacity-25")}
      transform={`translate(${station.x} ${station.y})`}
      onPointerDown={(e) => {
        lastPointer.current = e.pointerType === "mouse" ? "mouse" : "touch";
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") onHover(station.id, ref.current, "mouse");
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") onHover(null, null, "mouse");
      }}
      onFocus={() => onHover(station.id, ref.current, "keyboard")}
      onBlur={() => onHover(null, null, "keyboard")}
      onClick={() => onActivate(station.id, lastPointer.current, ref.current)}
      onKeyDown={onKeyDown}
    >
      {/* Generous transparent hit area so phones get a ≥32px target when zoomed. */}
      <rect x={-33} y={-40} width={66} height={80} rx={10} fill="transparent" />
      <g transform={`rotate(${station.rotation})`}>
        {station.status === "in-game" ? (
          <circle r={24} fill="none" stroke={fill} strokeWidth={1.5} className="station-pulse" />
        ) : null}
        <rect
          x={-26}
          y={-16}
          width={52}
          height={32}
          rx={7}
          fill={fill}
          fillOpacity={hovered ? 0.34 : 0.16}
          stroke={fill}
          strokeWidth={hovered ? 2 : 1.25}
          strokeDasharray={station.status === "reserved" ? "4 3" : undefined}
          className="transition-[fill-opacity,stroke-width] duration-200"
        />
        <rect x={-15} y={-12} width={30} height={4} rx={2} fill={fill} fillOpacity={0.9} />
        <circle cy={24} r={6.5} fill="var(--color-graphite)" stroke={fill} strokeOpacity={0.55} />
      </g>
      <text
        y={4}
        textAnchor="middle"
        className="pointer-events-none fill-ink font-mono text-[11px] font-semibold select-none"
      >
        {station.id}
      </text>
      {mine ? (
        <g transform="translate(20 -22)">
          <circle r={8} fill="var(--color-status-held)" />
          <text y={3} textAnchor="middle" className="pointer-events-none fill-void font-mono text-[8px] font-bold">
            ME
          </text>
        </g>
      ) : null}
      {hovered ? (
        <rect x={-31} y={-21} width={62} height={42} rx={10} fill="none" stroke="var(--color-volt)" strokeWidth={1.5} className="station-focus" />
      ) : null}
    </g>
  );
}

export const StationNode = memo(StationNodeImpl);
