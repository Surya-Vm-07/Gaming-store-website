"use client";

import type { JSX } from "react";
import Link from "next/link";
import { ArrowUpRight, Users } from "lucide-react";
import { PrizeCounter } from "@/components/esports/PrizeCounter";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Reveal } from "@/components/ui/Reveal";
import { TOURNAMENTS } from "@/data/tournaments";
import { useCountdown, useNow } from "@/hooks/useCountdown";
import { formatDay, formatINR, pad2 } from "@/lib/format";
import { useSlotsTaken } from "@/store/useEsportsStore";

const BY_DATE = [...TOURNAMENTS].sort((a, b) => a.startsAt.localeCompare(b.startsAt));

function Unit({ value, label }: { value: number | null; label: string }): JSX.Element {
  return (
    <div className="min-w-0 rounded-input border border-line bg-void/60 px-2 py-3 text-center sm:px-4">
      <p className="font-mono text-[clamp(1.5rem,1rem+2.4vw,3rem)] leading-none font-semibold tabular-nums">
        {value === null ? "--" : pad2(value)}
      </p>
      <p className="label mt-2 text-mute">{label}</p>
    </div>
  );
}

/** The soonest upcoming event: live countdown, prize counter and slots left. */
export function TournamentTeaser(): JSX.Element {
  const now = useNow();
  const next = BY_DATE.find((t) => now === 0 || new Date(t.startsAt).getTime() > now) ?? BY_DATE[0]!;
  const countdown = useCountdown(next.startsAt);
  const taken = useSlotsTaken(next.id);
  const left = Math.max(0, next.slotsTotal - taken);

  return (
    <section className="overflow-x-clip py-24 md:py-36" aria-labelledby="teaser-title">
      <div className="container-x">
        <Reveal>
          <GlassPanel glow className="relative overflow-hidden p-6 md:p-10 lg:p-14">
            <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-ultra/25 blur-[100px]" aria-hidden="true" />
            <div className="relative grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div>
                <p className="label text-volt">
                  Next up · {next.game} {next.format} · {formatDay(next.startsAt)}
                </p>
                <h2 id="teaser-title" className="mt-4 text-h2 font-bold uppercase">
                  {next.name}
                </h2>
                <div className="mt-8 flex flex-wrap gap-x-10 gap-y-6">
                  <PrizeCounter amount={next.prizePool} />
                  <div className="flex items-center gap-3">
                    <Users className="size-5 text-volt" aria-hidden="true" />
                    <div>
                      <p className="label text-mute">Slots left</p>
                      <p className="font-mono text-xl font-semibold tabular-nums">
                        {left}
                        <span className="text-mute">/{next.slotsTotal}</span>
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="label text-mute">Entry</p>
                    <p className="font-mono text-xl font-semibold">{formatINR(next.entryFee)}</p>
                  </div>
                </div>
              </div>
              <div>
                <div className="grid grid-cols-4 gap-2 sm:gap-3" role="timer" aria-label="Time until the bracket starts">
                  <Unit value={countdown?.days ?? null} label="Days" />
                  <Unit value={countdown?.hours ?? null} label="Hrs" />
                  <Unit value={countdown?.minutes ?? null} label="Min" />
                  <Unit value={countdown?.seconds ?? null} label="Sec" />
                </div>
                <Link
                  href="/esports"
                  className="mt-6 inline-flex h-12 items-center gap-2 rounded-full border border-volt/50 px-6 text-sm font-semibold text-volt transition-colors hover:bg-volt hover:text-void"
                >
                  View brackets & register <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </div>
          </GlassPanel>
        </Reveal>
      </div>
    </section>
  );
}
