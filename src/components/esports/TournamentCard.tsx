"use client";

import { useId, useState, type JSX } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, Check, ChevronDown, Swords } from "lucide-react";
import { BracketPreview } from "./BracketPreview";
import { PrizeCounter } from "./PrizeCounter";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { deriveStatus } from "@/data/tournaments";
import { useNow } from "@/hooks/useCountdown";
import { useHydrated } from "@/hooks/useHydrated";
import { cn } from "@/lib/cn";
import { formatDay, formatINR } from "@/lib/format";
import { ease } from "@/lib/motion";
import { useEsportsStore, useIsRegistered, useSlotsTaken } from "@/store/useEsportsStore";
import type { Tournament, TournamentStatus } from "@/types/esports";

const CHIP: Record<TournamentStatus, { label: string; className: string }> = {
  open: { label: "Open", className: "border-volt/40 text-volt" },
  filling: { label: "Filling fast", className: "border-status-held/50 text-status-held" },
  full: { label: "Full", className: "border-line text-mute" },
  live: { label: "● Live", className: "border-ultra/60 bg-ultra/15 text-ink" },
};

/** Event card: slots bar, prize counter, derived status chip, expandable bracket and Register. */
export function TournamentCard({ tournament, onRegister }: { tournament: Tournament; onRegister: (id: string) => void }): JSX.Element {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const now = useNow();
  const hydrated = useHydrated();
  const taken = useSlotsTaken(tournament.id);
  const registeredRaw = useIsRegistered(tournament.id);
  const registered = hydrated && registeredRaw;
  const code = useEsportsStore((s) => s.registrations.find((r) => r.tournamentId === tournament.id)?.code);
  const status = deriveStatus(tournament, taken, now);
  const chip = CHIP[status];
  const full = taken >= tournament.slotsTotal;
  const fill = Math.min(1, taken / tournament.slotsTotal);

  return (
    <GlassPanel as="article" glow data-focus-scope className="flex flex-col p-6 md:p-7" aria-labelledby={`${panelId}-title`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="label text-volt">
            {tournament.game} · {tournament.format}
          </p>
          <h3 id={`${panelId}-title`} className="mt-2 text-h3 font-bold uppercase">
            {tournament.name}
          </h3>
        </div>
        <span className={cn("label shrink-0 rounded-chip border px-2.5 py-1.5 !tracking-[0.14em]", chip.className)}>{chip.label}</span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 font-mono text-sm sm:grid-cols-3">
        <div>
          <dt className="label text-mute">Date</dt>
          <dd className="mt-1 flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-volt" aria-hidden="true" /> {formatDay(tournament.startsAt)}
          </dd>
        </div>
        <div>
          <dt className="label text-mute">Format</dt>
          <dd className="mt-1 flex items-center gap-1.5">
            <Swords className="size-3.5 text-volt" aria-hidden="true" /> {tournament.format === "5v5" ? "Teams of 5" : "Solo"}
          </dd>
        </div>
        <div>
          <dt className="label text-mute">Entry</dt>
          <dd className="mt-1">{formatINR(tournament.entryFee)}</dd>
        </div>
      </dl>

      <div className="mt-6">
        <div className="flex justify-between font-mono text-xs">
          <span className="text-mute">Slots</span>
          <span className="tabular-nums">
            <span className="text-ink">{taken}</span>
            <span className="text-mute">/{tournament.slotsTotal}</span>
          </span>
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-void"
          role="progressbar"
          aria-label={`${taken} of ${tournament.slotsTotal} slots taken`}
          aria-valuemin={0}
          aria-valuemax={tournament.slotsTotal}
          aria-valuenow={taken}
        >
          <div
            className={cn(
              "h-full origin-left rounded-full transition-transform duration-700 ease-[var(--ease-out-expo)]",
              full ? "bg-mute" : status === "filling" ? "bg-status-held" : "bg-volt",
            )}
            style={{ transform: `scaleX(${fill})` }}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6">
        <PrizeCounter amount={tournament.prizePool} />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={`${panelId}-bracket`}
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-4 text-sm font-medium transition-colors hover:border-volt/50 hover:text-volt"
          >
            Bracket
            <ChevronDown className={cn("size-4 transition-transform duration-300", open && "rotate-180")} aria-hidden="true" />
          </button>
          {registered ? (
            <span
              tabIndex={-1}
              data-focus-return
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-volt/50 px-4 font-mono text-sm text-volt"
            >
              <Check className="size-4" aria-hidden="true" />
              <span className="sr-only">Registered, code </span>
              {code ?? "Registered"}
            </span>
          ) : (
            <button
              type="button"
              disabled={full}
              onClick={() => onRegister(tournament.id)}
              className="inline-flex h-11 items-center rounded-full bg-volt px-5 text-sm font-semibold text-void transition-colors hover:bg-ink disabled:bg-graphite disabled:text-mute"
            >
              {full ? "Full" : "Register"}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={`${panelId}-bracket`}
            key="bracket"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: ease.out }}
            className="overflow-hidden"
          >
            <div className="pt-6">
              <p className="label mb-3 flex items-center justify-between text-mute">
                Qualifier bracket
                <span className="text-volt/70 sm:hidden" aria-hidden="true">
                  Swipe →
                </span>
              </p>
              <BracketPreview bracket={tournament.bracket} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </GlassPanel>
  );
}
