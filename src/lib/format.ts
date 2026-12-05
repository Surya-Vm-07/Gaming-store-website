const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const compact = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const int = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

const clock = new Intl.DateTimeFormat("en-IN", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const day = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  timeZone: "Asia/Kolkata",
});

/** 249999 → "₹2,49,999" */
export function formatINR(value: number): string {
  return inr.format(Math.round(value));
}

/** 500000 → "5L" style compact count. */
export function formatCompact(value: number): string {
  return compact.format(value);
}

export function formatInt(value: number): string {
  return int.format(Math.round(value));
}

/** 150 → "2h 30m", 45 → "45m" */
export function formatDuration(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h === 0) return `${rest}m`;
  return rest === 0 ? `${h}h` : `${h}h ${rest}m`;
}

/** Epoch ms → "21:30" in the viewer's local time. */
export function formatClock(epochMs: number): string {
  return clock.format(epochMs);
}

/** ISO → "19 Dec" pinned to the venue's time zone so server and client agree. */
export function formatDay(iso: string): string {
  return day.format(new Date(iso));
}

export function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Random human-readable code without look-alike characters (no 0/O, 1/I). Call from events, never during render. */
export function randomCode(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return out;
}
