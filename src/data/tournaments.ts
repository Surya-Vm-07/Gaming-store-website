import type { BracketMatch, Tournament, TournamentStatus } from "@/types/esports";

function bracket(seeds: readonly string[], winners: readonly ("a" | "b" | undefined)[]): BracketMatch[] {
  const qf: BracketMatch[] = [0, 1, 2, 3].map((i) => ({
    id: `qf${i}`,
    round: 0,
    a: seeds[i * 2] ?? "TBD",
    b: seeds[i * 2 + 1] ?? "TBD",
    winner: winners[i],
  }));
  const pick = (m: BracketMatch): string => (m.winner ? (m.winner === "a" ? m.a : m.b) : "TBD");
  const sf: BracketMatch[] = [0, 1].map((i) => ({
    id: `sf${i}`,
    round: 1,
    a: pick(qf[i * 2]!),
    b: pick(qf[i * 2 + 1]!),
    winner: winners[4 + i],
  }));
  const final: BracketMatch = {
    id: "f",
    round: 2,
    a: pick(sf[0]!),
    b: pick(sf[1]!),
    winner: winners[6],
  };
  return [...qf, ...sf, final];
}

export const TOURNAMENTS: readonly Tournament[] = [
  {
    id: "apex-valorant-winter",
    name: "Apex Winter Clash",
    game: "Valorant",
    format: "5v5",
    startsAt: "2026-12-19T17:00:00+05:30",
    entryFee: 2500,
    prizePool: 500000,
    slotsTotal: 16,
    slotsTaken: 13,
    bracket: bracket(
      ["Night Owls", "Static Ghosts", "Kernel Panic", "Rogue Byte", "Zero Ping", "Blue Shift", "Crit Club", "Halo Squad"],
      ["a", "b", "a", "a", "a", undefined, undefined],
    ),
  },
  {
    id: "forge-cs2-major",
    name: "Forge CS2 Invitational",
    game: "CS2",
    format: "5v5",
    startsAt: "2027-01-09T16:00:00+05:30",
    entryFee: 2500,
    prizePool: 400000,
    slotsTotal: 16,
    slotsTaken: 6,
    bracket: bracket(
      ["Entry Frag", "Smoke Sig", "Last Round", "Eco Kings", "Flash Point", "Mid Control", "Clutch Co", "Retake"],
      ["a", "a", "b", "a", "a", "b", "b"],
    ),
  },
  {
    id: "volt-fc-cup",
    name: "Volt FC Cup",
    game: "EA FC",
    format: "1v1",
    startsAt: "2027-01-24T14:00:00+05:30",
    entryFee: 499,
    prizePool: 150000,
    slotsTotal: 64,
    slotsTaken: 64,
    bracket: bracket(
      ["kaizen10", "volley", "nutmeg", "tikitaka", "rabona", "golazo", "offside", "panenka"],
      ["b", "a", "a", "b", undefined, undefined, undefined],
    ),
  },
  {
    id: "iron-fist-tekken",
    name: "Iron Fist Nights",
    game: "Tekken 8",
    format: "1v1",
    startsAt: "2027-02-13T18:00:00+05:30",
    entryFee: 499,
    prizePool: 200000,
    slotsTotal: 32,
    slotsTaken: 20,
    bracket: bracket(
      ["electric", "hellsweep", "wavedash", "ewgf", "backdash", "parry", "rage art", "heat"],
      [undefined, undefined, undefined, undefined, undefined, undefined, undefined],
    ),
  },
];

export const ROSTER_SIZE: Readonly<Record<Tournament["format"], number>> = {
  "5v5": 5,
  "1v1": 1,
};

const LIVE_WINDOW_MS = 6 * 60 * 60 * 1000;

/** Status is always derived: full at capacity, filling at ≥75%, live from start to +6h, else open.
 *  `now` is 0 until mounted, in which case "live" is never claimed. */
export function deriveStatus(t: Tournament, taken: number, now: number): TournamentStatus {
  const start = new Date(t.startsAt).getTime();
  if (now && now >= start && now < start + LIVE_WINDOW_MS) return "live";
  if (taken >= t.slotsTotal) return "full";
  if (taken / t.slotsTotal >= 0.75) return "filling";
  return "open";
}
