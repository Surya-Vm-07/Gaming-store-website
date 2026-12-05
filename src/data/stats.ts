export interface Stat {
  value: number;
  suffix: string;
  label: string;
}

export const STATS: readonly Stat[] = [
  { value: 60, suffix: "", label: "Tournament rigs" },
  { value: 360, suffix: "Hz", label: "Panels on Pro FPS" },
  { value: 5090, suffix: "", label: "RTX-class GPUs in VIP" },
  { value: 24, suffix: "/7", label: "Doors open" },
];
