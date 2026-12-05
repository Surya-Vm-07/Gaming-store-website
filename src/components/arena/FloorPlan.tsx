"use client";

import type { JSX, ReactNode, RefObject } from "react";
import { motion } from "motion/react";
import { StationNode, type StationInput } from "./StationNode";
import { LANDMARKS, PLAN, ZONE_BY_ID, ZONES } from "@/data/zones";
import { ease } from "@/lib/motion";
import { useArenaStore } from "@/store/useArenaStore";
import type { ZoneId } from "@/types/arena";

interface FloorPlanProps {
  zone: ZoneId | "all";
  hoveredId: string | null;
  myStationIds: ReadonlySet<string>;
  onHover: (id: string | null, el: SVGGElement | null, input: StationInput) => void;
  onActivate: (id: string, input: StationInput, el: SVGGElement | null) => void;
  containerRef: RefObject<HTMLDivElement | null>;
  children?: ReactNode;
}

function Landmark({ rect, label }: { rect: { x: number; y: number; w: number; h: number }; label: string }): JSX.Element {
  return (
    <g>
      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={10} fill="var(--color-graphite)" stroke="var(--color-line)" />
      <text
        x={rect.x + rect.w / 2}
        y={rect.y + rect.h / 2 + 4}
        textAnchor="middle"
        className="fill-mute font-mono text-[12px] tracking-[0.3em] uppercase select-none"
      >
        {label}
      </text>
    </g>
  );
}

/** The map: a 1200×760 SVG. The zone filter animates the viewBox into that zone; other zones dim to 25%. */
export function FloorPlan({ zone, hoveredId, myStationIds, onHover, onActivate, containerRef, children }: FloorPlanProps): JSX.Element {
  const stations = useArenaStore((s) => s.stations);
  const vb = zone === "all" ? { x: 0, y: 0, w: PLAN.w, h: PLAN.h } : ZONE_BY_ID[zone].viewBox;

  return (
    <div ref={containerRef} className="relative">
      <motion.svg
        viewBox={`0 0 ${PLAN.w} ${PLAN.h}`}
        initial={false}
        animate={{ viewBox: `${vb.x} ${vb.y} ${vb.w} ${vb.h}` }}
        transition={{ duration: 0.6, ease: ease.out }}
        preserveAspectRatio="xMidYMid meet"
        className="block h-auto w-full"
        role="group"
        aria-label="Arena floor plan. Each rig is a button; available rigs open booking."
      >
        <defs>
          <pattern id="plan-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="rgba(120,180,255,0.06)" />
          </pattern>
        </defs>
        <rect width={PLAN.w} height={PLAN.h} fill="url(#plan-grid)" />
        <rect x={10} y={10} width={PLAN.w - 20} height={PLAN.h - 20} rx={22} fill="none" stroke="var(--color-line)" strokeWidth={2} />

        {ZONES.map((z) => (
          <g key={z.id} className="transition-opacity duration-500" opacity={zone === "all" || zone === z.id ? 1 : 0.25}>
            <rect
              x={z.region.x}
              y={z.region.y}
              width={z.region.w}
              height={z.region.h}
              rx={16}
              fill="rgba(19,24,36,0.45)"
              stroke="var(--color-line)"
              strokeDasharray="6 6"
            />
            <text
              x={z.region.x + 16}
              y={z.region.y + 24}
              className="fill-volt font-mono text-[12px] tracking-[0.24em] uppercase select-none"
            >
              {z.name} · ₹{z.ratePerHour}/hr
            </text>
          </g>
        ))}

        {/* Console lounge screens */}
        {[
          [800, 505],
          [1040, 505],
          [800, 640],
          [1040, 640],
        ].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={(x ?? 0) - 7} y={(y ?? 0) - 26} width={14} height={52} rx={3} fill="var(--color-carbon)" stroke="var(--color-line)" />
        ))}

        <Landmark rect={LANDMARKS.stage} label="Stage · Cast desk" />
        <Landmark rect={LANDMARKS.bar} label="Fuel bar" />
        <g>
          <rect
            x={LANDMARKS.entrance.x}
            y={LANDMARKS.entrance.y}
            width={LANDMARKS.entrance.w}
            height={LANDMARKS.entrance.h}
            fill="var(--color-void)"
          />
          <path
            d={`M${LANDMARKS.entrance.x} ${LANDMARKS.entrance.y + 2}h${LANDMARKS.entrance.w}`}
            stroke="var(--color-volt)"
            strokeWidth={3}
            strokeDasharray="10 8"
          />
          <text
            x={LANDMARKS.entrance.x + LANDMARKS.entrance.w / 2}
            y={LANDMARKS.entrance.y + 34}
            textAnchor="middle"
            className="fill-volt font-mono text-[12px] tracking-[0.3em] uppercase select-none"
          >
            Entrance
          </text>
        </g>

        {stations.map((s) => (
          <StationNode
            key={s.id}
            station={s}
            hovered={hoveredId === s.id}
            dimmed={zone !== "all" && zone !== s.zone}
            mine={myStationIds.has(s.id)}
            onHover={onHover}
            onActivate={onActivate}
          />
        ))}
      </motion.svg>
      {children}
    </div>
  );
}
