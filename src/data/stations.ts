import type { Station, StationSpecs, StationStatus, ZoneId } from "@/types/arena";

const SPECS: Readonly<Record<ZoneId, StationSpecs>> = {
  pro: {
    gpu: "RTX 5080 16GB",
    cpu: "Ryzen 7 9800X3D",
    ram: "32GB DDR5-6000",
    display: '25" 1080p eSports panel',
    refreshHz: 360,
    peripherals: ["Hall-effect TKL", "58g wireless mouse", "Closed-back headset"],
  },
  vip: {
    gpu: "RTX 5090 32GB",
    cpu: "Ryzen 9 9950X3D",
    ram: "64GB DDR5-6400",
    display: '32" 4K QD-OLED',
    refreshHz: 240,
    peripherals: ["Rapid-trigger 75%", "Ultralight mouse", "Planar headphones", "Stream deck"],
  },
  console: {
    gpu: "PlayStation 5 Pro",
    cpu: "8-core Zen 2",
    ram: "16GB GDDR6",
    display: '65" 4K OLED TV',
    refreshHz: 120,
    peripherals: ["4 controllers", "Soundbar + sub", "3-seat sofa"],
  },
};

function id(prefix: string, n: number): string {
  return `${prefix}${String(n).padStart(2, "0")}`;
}

/** Deterministic status so server and client render the same floor. 37 is coprime with 60,
 *  so the hash is a permutation: exactly 38 in-game, 8 reserved, 14 free. */
function seedStatus(index: number): StationStatus {
  const h = (index * 37 + 11) % 60;
  if (h < 38) return "in-game";
  if (h < 46) return "reserved";
  return "available";
}

/** Minutes until a seeded busy station frees up (5–89). */
export function seedBusyMinutes(index: number): number {
  return 5 + ((index * 13 + 7) % 85);
}

export function buildStations(): Station[] {
  const out: Omit<Station, "status" | "freeAt">[] = [];

  // Pro FPS: 4 rows of 8, rows face each other in pairs.
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      out.push({
        id: id("P", row * 8 + col + 1),
        zone: "pro",
        x: 100 + col * 70,
        y: 180 + row * 98 + (row % 2 === 0 ? 0 : -14),
        rotation: row % 2 === 0 ? 0 : 180,
        specs: SPECS.pro,
      });
    }
  }

  // VIP: 2 rows of 6 pods.
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      out.push({
        id: id("V", row * 6 + col + 1),
        zone: "vip",
        x: 740 + col * 72,
        y: 150 + row * 140,
        rotation: row === 0 ? 0 : 180,
        specs: SPECS.vip,
      });
    }
  }

  // Console: 4 lounges of 4 seats around a screen.
  const lounges = [
    { x: 800, y: 505 },
    { x: 1040, y: 505 },
    { x: 800, y: 640 },
    { x: 1040, y: 640 },
  ];
  const seats: { dx: number; dy: number; rotation: Station["rotation"] }[] = [
    { dx: -48, dy: -26, rotation: 0 },
    { dx: 48, dy: -26, rotation: 0 },
    { dx: -48, dy: 26, rotation: 180 },
    { dx: 48, dy: 26, rotation: 180 },
  ];
  lounges.forEach((l, li) => {
    seats.forEach((s, si) => {
      out.push({
        id: id("C", li * 4 + si + 1),
        zone: "console",
        x: l.x + s.dx,
        y: l.y + s.dy,
        rotation: s.rotation,
        specs: SPECS.console,
      });
    });
  });

  return out.map((s, i) => ({ ...s, status: seedStatus(i), freeAt: null }));
}

export const STATION_COUNT = 60;
