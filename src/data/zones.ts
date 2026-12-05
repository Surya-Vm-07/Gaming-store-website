import type { DurationOption, StartOffset, Zone, ZoneId } from "@/types/arena";

/** The plan is drawn in a 1200 × 760 SVG coordinate space. */
export const PLAN = { w: 1200, h: 760 } as const;

export const ZONES: readonly Zone[] = [
  {
    id: "pro",
    name: "Pro FPS",
    short: "Pro FPS",
    tagline: "32 tournament rigs tuned for frames, not frills.",
    heroSpec: "RTX 5080 · 360Hz",
    ratePerHour: 249,
    nightPass: 1299,
    region: { x: 40, y: 120, w: 600, h: 420 },
    viewBox: { x: 30, y: 110, w: 620, h: 440 },
  },
  {
    id: "vip",
    name: "VIP Pods",
    short: "VIP",
    tagline: "Closed pods, 4K OLED and a door that shuts.",
    heroSpec: "RTX 5090 · 4K OLED 240Hz",
    ratePerHour: 449,
    nightPass: 2299,
    region: { x: 680, y: 40, w: 480, h: 340 },
    viewBox: { x: 670, y: 30, w: 500, h: 360 },
  },
  {
    id: "console",
    name: "Console Lounge",
    short: "Console",
    tagline: "Four sofa lounges, 65-inch screens, couch co-op.",
    heroSpec: "PS5 Pro · 65\" 4K 120Hz",
    ratePerHour: 179,
    nightPass: 899,
    region: { x: 680, y: 420, w: 480, h: 300 },
    viewBox: { x: 670, y: 410, w: 500, h: 320 },
  },
];

export const ZONE_BY_ID: Readonly<Record<ZoneId, Zone>> = {
  pro: ZONES[0]!,
  vip: ZONES[1]!,
  console: ZONES[2]!,
};

export const ZONE_IDS: readonly ZoneId[] = ["pro", "vip", "console"];

export function isZoneId(value: string | null | undefined): value is ZoneId {
  return value === "pro" || value === "vip" || value === "console";
}

export const DURATIONS: readonly DurationOption[] = [
  { id: "1h", label: "1h", hours: 1 },
  { id: "2h", label: "2h", hours: 2 },
  { id: "3h", label: "3h", hours: 3 },
  { id: "5h", label: "5h", hours: 5 },
  { id: "night", label: "Night Pass", hours: 8, flat: true },
];

export const START_OFFSETS: readonly { value: StartOffset; label: string }[] = [
  { value: 0, label: "Now" },
  { value: 30, label: "+30 min" },
  { value: 60, label: "+1 h" },
  { value: 120, label: "+2 h" },
];

/** Fixed landmarks drawn on the plan. */
export const LANDMARKS = {
  stage: { x: 40, y: 40, w: 600, h: 56 },
  bar: { x: 40, y: 580, w: 380, h: 56 },
  entrance: { x: 460, y: 700, w: 180, h: 60 },
} as const;
