import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";
import { buildStations, seedBusyMinutes } from "@/data/stations";
import { DURATIONS, ZONE_BY_ID } from "@/data/zones";
import { randomCode } from "@/lib/format";
import { quoteBooking } from "@/lib/pricing";
import type { Booking, BookingDraft, Station, ZoneId } from "@/types/arena";

const MIN = 60_000;

interface ArenaState {
  stations: Station[];
  bookings: Booking[];
  /** True once live timers have been seeded on the client. */
  ready: boolean;
  init: (now: number) => void;
  book: (draft: BookingDraft) => Booking | null;
  cancel: (id: string) => void;
  tickLive: (now: number) => void;
}

function applyBookings(stations: Station[], bookings: readonly Booking[]): Station[] {
  const byStation = new Map(bookings.map((b) => [b.stationId, b]));
  return stations.map((s) => {
    const b = byStation.get(s.id);
    return b ? { ...s, status: "reserved", freeAt: b.endsAt } : s;
  });
}

export const useArenaStore = create<ArenaState>()(
  persist(
    (set, get) => ({
      stations: buildStations(),
      bookings: [],
      ready: false,

      init: (now) => {
        if (get().ready) return;
        const bookings = get().bookings.filter((b) => b.endsAt > now);
        const seeded = get().stations.map((s, i) =>
          s.status === "available" ? s : { ...s, freeAt: now + seedBusyMinutes(i) * MIN },
        );
        set({ bookings, stations: applyBookings(seeded, bookings), ready: true });
      },

      book: (draft) => {
        const station = get().stations.find((s) => s.id === draft.stationId);
        const duration = DURATIONS.find((d) => d.id === draft.durationId);
        if (!station || !duration || station.status !== "available") return null;

        const now = Date.now();
        const startsAt = now + draft.startOffset * MIN;
        const endsAt = startsAt + duration.hours * 60 * MIN;
        const quote = quoteBooking(draft, ZONE_BY_ID[station.zone]);
        const booking: Booking = {
          ...draft,
          addons: draft.addons.filter((a) => a.qty > 0),
          id: `NXB-${randomCode(5)}`,
          createdAt: now,
          startsAt,
          endsAt,
          total: quote.total,
        };
        set((state) => ({
          bookings: [booking, ...state.bookings],
          stations: state.stations.map((s) =>
            s.id === station.id ? { ...s, status: "reserved", freeAt: endsAt } : s,
          ),
        }));
        return booking;
      },

      cancel: (id) => {
        const booking = get().bookings.find((b) => b.id === id);
        if (!booking) return;
        set((state) => ({
          bookings: state.bookings.filter((b) => b.id !== id),
          stations: state.stations.map((s) =>
            s.id === booking.stationId ? { ...s, status: "available", freeAt: null } : s,
          ),
        }));
      },

      tickLive: (now) => {
        const { stations, bookings } = get();
        const booked = new Set(bookings.filter((b) => b.endsAt > now).map((b) => b.stationId));
        const expired = new Set(bookings.filter((b) => b.endsAt <= now).map((b) => b.id));

        // Release anything whose time ran out.
        let next = stations.map((s) => {
          if (booked.has(s.id)) return s;
          if (s.status !== "available" && s.freeAt !== null && s.freeAt <= now) {
            return { ...s, status: "available" as const, freeAt: null };
          }
          return s;
        });

        // Flip one walk-in rig, steering occupancy toward 40–50 of 60.
        const candidates = next.filter((s) => !booked.has(s.id) && s.status !== "reserved");
        const occupied = next.filter((s) => s.status !== "available").length;
        const wantBusy = occupied < 40 ? true : occupied > 50 ? false : Math.random() < 0.5;
        const pool = candidates.filter((s) => (wantBusy ? s.status === "available" : s.status === "in-game"));
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) {
          next = next.map((s) =>
            s.id === pick.id
              ? wantBusy
                ? { ...s, status: "in-game" as const, freeAt: now + (20 + Math.floor(Math.random() * 70)) * MIN }
                : { ...s, status: "available" as const, freeAt: null }
              : s,
          );
        }

        set({
          stations: next,
          bookings: expired.size ? bookings.filter((b) => !expired.has(b.id)) : bookings,
        });
      },
    }),
    {
      name: "nx-arena",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ bookings: state.bookings }),
      skipHydration: true,
    },
  ),
);

export interface ZoneCounts {
  free: number;
  busy: number;
  held: number;
  total: number;
}

export function useZoneCounts(zone?: ZoneId): ZoneCounts {
  return useArenaStore(
    useShallow((state) => {
      const counts: ZoneCounts = { free: 0, busy: 0, held: 0, total: 0 };
      for (const s of state.stations) {
        if (zone && s.zone !== zone) continue;
        counts.total++;
        if (s.status === "available") counts.free++;
        else if (s.status === "in-game") counts.busy++;
        else counts.held++;
      }
      return counts;
    }),
  );
}

export function useStation(id: string | null): Station | undefined {
  return useArenaStore((state) => (id ? state.stations.find((s) => s.id === id) : undefined));
}
