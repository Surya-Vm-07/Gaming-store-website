import type { LucideIcon } from "lucide-react";

export type ZoneId = "pro" | "vip" | "console";
export type StationStatus = "available" | "in-game" | "reserved";
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StationSpecs {
  gpu: string;
  cpu: string;
  ram: string;
  display: string;
  refreshHz: number;
  peripherals: readonly string[];
}

export interface Station {
  /** "P07" */
  id: string;
  zone: ZoneId;
  /** Centre of the rig in the 1200×760 plan. */
  x: number;
  y: number;
  rotation: 0 | 90 | 180 | 270;
  specs: StationSpecs;
  status: StationStatus;
  /** Epoch ms when the current session or hold ends. */
  freeAt: number | null;
}

export interface Zone {
  id: ZoneId;
  name: string;
  short: string;
  tagline: string;
  heroSpec: string;
  ratePerHour: number;
  /** Flat price of the 8-hour Night Pass in this zone. */
  nightPass: number;
  region: Rect;
  viewBox: Rect;
}

export type AddonUnit = "unit" | "session";
export interface Addon {
  id: string;
  name: string;
  price: number;
  unit: AddonUnit;
  icon: LucideIcon;
}

export type DurationId = "1h" | "2h" | "3h" | "5h" | "night";
export interface DurationOption {
  id: DurationId;
  label: string;
  hours: number;
  /** Billed at the zone's Night Pass flat rate instead of hourly. */
  flat?: boolean;
}

/** Minutes from now. */
export type StartOffset = 0 | 30 | 60 | 120;

export interface AddonSelection {
  addonId: string;
  qty: number;
}

export interface BookingDraft {
  stationId: string;
  durationId: DurationId;
  startOffset: StartOffset;
  addons: AddonSelection[];
}

export interface Booking extends BookingDraft {
  id: string;
  createdAt: number;
  startsAt: number;
  endsAt: number;
  total: number;
}

export interface QuoteLine {
  label: string;
  amount: number;
}

export interface Quote {
  lines: QuoteLine[];
  subtotal: number;
  gst: number;
  total: number;
}
