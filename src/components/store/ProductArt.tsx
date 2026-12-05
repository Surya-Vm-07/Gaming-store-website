import type { JSX } from "react";
import { cn } from "@/lib/cn";
import type { Accent, Category } from "@/types/store";

const ACCENT: Record<Accent, string> = {
  volt: "#00D2FF",
  deep: "#0077FF",
  ultra: "#7B5CFF",
};

interface ProductArtProps {
  id: string;
  category: Category;
  accent: Accent;
  className?: string;
}

function Fan({ cx, cy, r, c }: { cx: number; cy: number; r: number; c: string }): JSX.Element {
  const blades = Array.from({ length: 9 }, (_, i) => i * 40);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={r} fill="#05060A" stroke={c} strokeOpacity="0.5" strokeWidth="1.5" />
      {blades.map((deg) => (
        <path
          key={deg}
          d={`M0 0 Q ${r * 0.35} ${-r * 0.55} ${r * 0.12} ${-r * 0.92}`}
          fill="none"
          stroke={c}
          strokeOpacity="0.55"
          strokeWidth="5"
          strokeLinecap="round"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle r={r * 0.22} fill="#131824" stroke={c} strokeWidth="1.5" />
    </g>
  );
}

function Gpu({ c, g }: { c: string; g: string }): JSX.Element {
  return (
    <g>
      <rect x="40" y="96" width="320" height="120" rx="14" fill={`url(#${g})`} stroke={c} strokeOpacity="0.45" />
      <rect x="40" y="208" width="320" height="6" rx="3" fill={c} opacity="0.9" />
      <Fan cx={100} cy={152} r={40} c={c} />
      <Fan cx={200} cy={152} r={40} c={c} />
      <Fan cx={300} cy={152} r={40} c={c} />
      <rect x="60" y="216" width="150" height="14" rx="2" fill="#131824" stroke={c} strokeOpacity="0.4" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={64 + i * 10} y="219" width="6" height="8" fill={c} opacity="0.35" />
      ))}
    </g>
  );
}

function KeyboardArt({ c, g }: { c: string; g: string }): JSX.Element {
  const rows = [14, 14, 13, 12, 8];
  return (
    <g transform="translate(200 150) rotate(-8) translate(-160 -62)">
      <rect width="320" height="124" rx="14" fill={`url(#${g})`} stroke={c} strokeOpacity="0.45" />
      {rows.map((count, r) =>
        Array.from({ length: count }, (_, k) => {
          const w = r === 4 && k === 3 ? 96 : 18;
          const x = 14 + k * 21.4 + (r === 4 && k > 3 ? 78 : 0) + r * 2;
          return (
            <rect
              key={`${r}-${k}`}
              x={x}
              y={12 + r * 21}
              width={w}
              height="17"
              rx="3.5"
              fill="#131824"
              stroke={c}
              strokeOpacity={(r + k) % 5 === 0 ? 0.9 : 0.3}
            />
          );
        }),
      )}
    </g>
  );
}

function MouseArt({ c, g }: { c: string; g: string }): JSX.Element {
  return (
    <g transform="translate(200 150) rotate(14)">
      <path d="M0 -112 C 62 -112 74 -40 70 24 C 66 90 34 118 0 118 C -34 118 -66 90 -70 24 C -74 -40 -62 -112 0 -112 Z" fill={`url(#${g})`} stroke={c} strokeOpacity="0.55" />
      <path d="M0 -112 V -30" stroke={c} strokeOpacity="0.5" strokeWidth="1.5" />
      <rect x="-6" y="-84" width="12" height="30" rx="6" fill="#131824" stroke={c} />
      <path d="M-58 20 C -50 70 -20 96 0 100 C 20 96 50 70 58 20" fill="none" stroke={c} strokeWidth="3" opacity="0.8" />
    </g>
  );
}

function MonitorArt({ c, g }: { c: string; g: string }): JSX.Element {
  return (
    <g>
      <rect x="44" y="40" width="312" height="180" rx="10" fill="#0B0E14" stroke={c} strokeOpacity="0.5" />
      <rect x="54" y="50" width="292" height="160" rx="4" fill={`url(#${g})`} />
      <path d="M54 170 L120 120 L170 150 L240 86 L346 150 V210 H54 Z" fill={c} opacity="0.16" />
      <path d="M54 170 L120 120 L170 150 L240 86 L346 150" fill="none" stroke={c} strokeWidth="2" opacity="0.8" />
      <path d="M186 220 h28 l10 36 h-48 z" fill="#131824" stroke={c} strokeOpacity="0.4" />
      <rect x="140" y="256" width="120" height="8" rx="4" fill="#131824" stroke={c} strokeOpacity="0.4" />
    </g>
  );
}

/** Procedural product visual per category, tinted by the product accent. Fills a 4:3 box. */
export function ProductArt({ id, category, accent, className }: ProductArtProps): JSX.Element {
  const c = ACCENT[accent];
  const g = `art-${id}`;
  const glow = `glow-${id}`;
  return (
    <svg viewBox="0 0 400 300" className={cn("aspect-[4/3] w-full", className)} aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1a2132" />
          <stop offset="100%" stopColor="#0B0E14" />
        </linearGradient>
        <radialGradient id={glow} cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor={c} stopOpacity="0.28" />
          <stop offset="100%" stopColor={c} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${glow})`} />
      {category === "gpu" ? <Gpu c={c} g={g} /> : null}
      {category === "keyboard" ? <KeyboardArt c={c} g={g} /> : null}
      {category === "mouse" ? <MouseArt c={c} g={g} /> : null}
      {category === "monitor" ? <MonitorArt c={c} g={g} /> : null}
    </svg>
  );
}
