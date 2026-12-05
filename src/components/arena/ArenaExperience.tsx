"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence } from "motion/react";
import { BookingDrawer } from "./BookingDrawer";
import { FloorPlan } from "./FloorPlan";
import { MyBookings } from "./MyBookings";
import { OccupancyBar } from "./OccupancyBar";
import type { StationInput } from "./StationNode";
import { StationTooltip } from "./StationTooltip";
import { ZoneFilter } from "./ZoneFilter";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { isZoneId } from "@/data/zones";
import { useHydrated } from "@/hooks/useHydrated";
import { useLiveTicker } from "@/hooks/useLiveTicker";
import { useSound } from "@/hooks/useSound";
import { formatDuration } from "@/lib/format";
import { useArenaStore, useStation } from "@/store/useArenaStore";
import { useUiStore } from "@/store/useUiStore";
import type { Rect, ZoneId } from "@/types/arena";

interface Hover {
  id: string;
  anchor: Rect;
  pinned: boolean;
}

const LEGEND = [
  { label: "Available", swatch: "bg-status-free" },
  { label: "In-game", swatch: "bg-status-busy" },
  { label: "Reserved", swatch: "border border-dashed border-status-held bg-status-held/30" },
] as const;

/** Arena orchestrator: reads ?zone=, owns hover/selection, runs the live ticker, mounts the booking drawer. */
export function ArenaExperience(): JSX.Element {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const zoneParam = params.get("zone");
  const zone: ZoneId | "all" = isZoneId(zoneParam) ? zoneParam : "all";

  const mapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mapWidth, setMapWidth] = useState(0);
  const hoveredStation = useStation(hover?.id ?? null);
  const bookings = useArenaStore((s) => s.bookings);
  const hydrated = useHydrated();
  const toast = useUiStore((s) => s.toast);
  const play = useSound();
  useLiveTicker();

  const myStationIds = useMemo(
    () => new Set(hydrated ? bookings.map((b) => b.stationId) : []),
    [bookings, hydrated],
  );

  // Mirror of `hover` for event handlers, so they never depend on when React runs state updaters.
  const hoverRef = useRef<Hover | null>(null);
  useEffect(() => {
    hoverRef.current = hover;
  }, [hover]);

  const anchorOf = useCallback((el: SVGGElement): Rect | null => {
    const box = mapRef.current?.getBoundingClientRect();
    if (!box) return null;
    const r = el.getBoundingClientRect();
    setMapWidth(box.width);
    return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
  }, []);

  const onHover = useCallback(
    (id: string | null, el: SVGGElement | null, _input: StationInput) => {
      if (hoverRef.current?.pinned) return;
      const anchor = id && el ? anchorOf(el) : null;
      setHover(id && anchor ? { id, anchor, pinned: false } : null);
      if (id) play("tick");
    },
    [anchorOf, play],
  );

  const onActivate = useCallback(
    (id: string, input: StationInput, el: SVGGElement | null) => {
      const station = useArenaStore.getState().stations.find((s) => s.id === id);
      if (!station) return;

      // Touch: the first tap pins the tooltip; its Book button (or a second tap) books.
      if (input === "touch") {
        const current = hoverRef.current;
        if (!(current?.id === id && current.pinned)) {
          const anchor = el ? anchorOf(el) : null;
          if (anchor) setHover({ id, anchor, pinned: true });
          play("tick");
          return;
        }
      }

      if (station.status === "available") {
        play("select");
        setHover(null);
        setSelectedId(id);
        return;
      }
      play("error");
      const mins = station.freeAt ? Math.max(1, Math.round((station.freeAt - Date.now()) / 60_000)) : null;
      const what = station.status === "in-game" ? "in-game" : "reserved";
      toast({
        tone: "error",
        title: `${id} is ${what}${mins ? `, free in ${formatDuration(mins)}` : ""}`,
        body: "Pick a glowing rig to book now",
      });
    },
    [anchorOf, play, toast],
  );

  // Tapping anywhere but a station or the tooltip clears a pinned tooltip.
  useEffect(() => {
    if (!hover?.pinned) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (t?.closest("[data-station-tooltip], [data-station]")) return;
      setHover(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [hover?.pinned]);

  const setZone = (next: ZoneId | "all") => {
    setHover(null);
    router.replace(next === "all" ? pathname : `${pathname}?zone=${next}`, { scroll: false });
  };

  return (
    <section className="container-x pb-24 md:pb-36" aria-label="Live floor and booking">
      <GlassPanel className="p-5 md:p-6">
        <OccupancyBar zone={zone} />
      </GlassPanel>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <ZoneFilter value={zone} onChange={setZone} />
        <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Legend">
          {LEGEND.map((item) => (
            <li key={item.label} className="flex items-center gap-2 font-mono text-[11px] text-mute uppercase">
              <span className={`size-3 rounded-[3px] ${item.swatch}`} aria-hidden="true" />
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <GlassPanel className="p-2 sm:p-4">
          <FloorPlan
            zone={zone}
            hoveredId={hover?.id ?? null}
            myStationIds={myStationIds}
            onHover={onHover}
            onActivate={onActivate}
            containerRef={mapRef}
          >
            <AnimatePresence>
              {hover && hoveredStation ? (
                <StationTooltip
                  key={hover.id}
                  station={hoveredStation}
                  anchor={hover.anchor}
                  containerWidth={mapWidth}
                  pinned={hover.pinned}
                  onBook={() => {
                    setHover(null);
                    setSelectedId(hover.id);
                  }}
                />
              ) : null}
            </AnimatePresence>
          </FloorPlan>
          <p className="px-2 pt-3 pb-1 font-mono text-[11px] text-mute sm:hidden">
            Tap a rig for specs, tap Book to reserve. Filter by zone to zoom in.
          </p>
        </GlassPanel>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <MyBookings />
        </div>
      </div>

      <BookingDrawer stationId={selectedId} onClose={() => setSelectedId(null)} />
    </section>
  );
}
