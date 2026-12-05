"use client";

import type { JSX } from "react";
import Link from "next/link";
import { ArrowUpRight, Gamepad2, Crosshair, Crown } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Reveal } from "@/components/ui/Reveal";
import { ZONES } from "@/data/zones";
import { formatINR } from "@/lib/format";
import { useZoneCounts } from "@/store/useArenaStore";
import type { Zone, ZoneId } from "@/types/arena";

const ICONS: Record<ZoneId, typeof Crosshair> = { pro: Crosshair, vip: Crown, console: Gamepad2 };

function ZoneCard({ zone, index }: { zone: Zone; index: number }): JSX.Element {
  const { free, total } = useZoneCounts(zone.id);
  const Icon = ICONS[zone.id];
  return (
    <Reveal delay={index * 0.08} className="h-full">
      <GlassPanel as="article" glow className="group h-full transition-transform duration-500 hover:-translate-y-1">
        <Link
          href={`/arena?zone=${zone.id}`}
          data-cursor="view"
          className="flex h-full flex-col gap-8 rounded-card p-6 md:p-8"
          aria-label={`${zone.name}: ${free} of ${total} free, from ${formatINR(zone.ratePerHour)} per hour`}
        >
          <div className="flex items-start justify-between">
            <span className="grid size-12 place-items-center rounded-full border border-line text-volt">
              <Icon className="size-5" />
            </span>
            <span className="flex items-center gap-2 font-mono text-xs text-mute">
              <span className="size-1.5 rounded-full bg-volt" aria-hidden="true" />
              <span className="text-ink tabular-nums">{free}</span>/{total} free
            </span>
          </div>
          <div>
            <p className="label text-mute">0{index + 1} · {zone.heroSpec}</p>
            <h3 className="mt-3 text-h3 font-bold uppercase">{zone.name}</h3>
            <p className="mt-2 text-sm text-mute">{zone.tagline}</p>
          </div>
          <div className="mt-auto flex items-end justify-between border-t border-line pt-5">
            <p className="font-mono text-sm">
              <span className="text-mute">from </span>
              <span className="text-lg font-semibold text-ink">{formatINR(zone.ratePerHour)}</span>
              <span className="text-mute">/hr</span>
            </p>
            <ArrowUpRight className="size-5 text-mute transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-volt" />
          </div>
        </Link>
      </GlassPanel>
    </Reveal>
  );
}

/** One card per zone with live free counts; each deep-links into the arena map filtered to that zone. */
export function ZonesPreview(): JSX.Element {
  return (
    <section className="overflow-x-clip py-24 md:py-36" aria-labelledby="zones-title">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-volt">The floor</p>
            <h2 id="zones-title" className="mt-3 text-h2 font-bold uppercase">
              Three zones.
              <br />
              <span className="text-gradient">One standard.</span>
            </h2>
          </div>
          <Link href="/arena" className="label inline-flex items-center gap-2 text-mute transition-colors hover:text-volt">
            Open live map <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3 md:gap-5">
          {ZONES.map((zone, i) => (
            <ZoneCard key={zone.id} zone={zone} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
