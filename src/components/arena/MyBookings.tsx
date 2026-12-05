"use client";

import type { JSX } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarClock, X } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { DURATIONS, ZONE_BY_ID } from "@/data/zones";
import { useNow } from "@/hooks/useCountdown";
import { useHydrated } from "@/hooks/useHydrated";
import { useSound } from "@/hooks/useSound";
import { formatClock, formatDuration, formatINR } from "@/lib/format";
import { spring } from "@/lib/motion";
import { useArenaStore } from "@/store/useArenaStore";
import { useUiStore } from "@/store/useUiStore";
import type { Booking } from "@/types/arena";

function BookingRow({ booking }: { booking: Booking }): JSX.Element {
  const now = useNow();
  const cancel = useArenaStore((s) => s.cancel);
  const toast = useUiStore((s) => s.toast);
  const play = useSound();
  const station = useArenaStore((s) => s.stations.find((st) => st.id === booking.stationId));
  const duration = DURATIONS.find((d) => d.id === booking.durationId);
  const zone = station ? ZONE_BY_ID[station.zone] : null;

  let state = "";
  if (now) {
    if (now < booking.startsAt) state = `starts in ${formatDuration((booking.startsAt - now) / 60_000)}`;
    else state = `live · ${formatDuration((booking.endsAt - now) / 60_000)} left`;
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
      transition={spring.soft}
      className="rounded-input border border-line bg-void/50 p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-lg leading-none font-semibold">{booking.stationId}</p>
          <p className="label mt-1.5 text-mute">{zone?.name}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            cancel(booking.id);
            play("select");
            toast({ tone: "info", title: `${booking.stationId} released`, body: `${booking.id} cancelled` });
          }}
          className="inline-flex h-8 items-center gap-1 rounded-full border border-line px-3 text-xs text-mute transition-colors hover:border-status-held hover:text-status-held"
          aria-label={`Cancel booking ${booking.id} for ${booking.stationId}`}
        >
          <X className="size-3" /> Cancel
        </button>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px]">
        <div>
          <dt className="text-mute">Start</dt>
          <dd className="text-ink">{formatClock(booking.startsAt)}</dd>
        </div>
        <div>
          <dt className="text-mute">Length</dt>
          <dd className="text-ink">{duration?.label}</dd>
        </div>
        <div>
          <dt className="text-mute">Paid</dt>
          <dd className="text-ink">{formatINR(booking.total)}</dd>
        </div>
      </dl>
      <p className="mt-3 font-mono text-[11px] text-volt">{state || " "}</p>
    </motion.li>
  );
}

/** The visitor's persisted reservations with a countdown and Cancel. */
export function MyBookings(): JSX.Element {
  const hydrated = useHydrated();
  const bookings = useArenaStore((s) => s.bookings);
  const list = hydrated ? bookings : [];

  return (
    <GlassPanel as="aside" className="p-5" aria-labelledby="my-bookings-title">
      <div className="flex items-center justify-between">
        <h2 id="my-bookings-title" className="label text-ink">
          My bookings
        </h2>
        <span className="font-mono text-xs text-mute">{list.length}</span>
      </div>
      {list.length === 0 ? (
        <div className="mt-6 mb-2 text-center">
          <CalendarClock className="mx-auto size-6 text-mute" aria-hidden="true" />
          <p className="mt-3 text-sm text-mute">
            No rigs held yet. Pick a <span className="text-volt">glowing</span> station on the map to book it.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          <AnimatePresence initial={false}>
            {list.map((b) => (
              <BookingRow key={b.id} booking={b} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </GlassPanel>
  );
}
