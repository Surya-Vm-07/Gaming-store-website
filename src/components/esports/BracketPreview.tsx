import type { JSX } from "react";
import type { BracketMatch } from "@/types/esports";

const COL_X = [0, 230, 460];
const BOX_W = 180;
const BOX_H = 56;
const ROW = 74;
const PAD = 8;
const ROUND_LABEL = ["Quarter-finals", "Semi-finals", "Final"];

function centerY(round: number, index: number): number {
  // QF rows are evenly spaced; each later round sits midway between the two matches that feed it.
  const span = ROW * 2 ** round;
  return PAD + 20 + span / 2 + index * span;
}

function Match({ match, index }: { match: BracketMatch; index: number }): JSX.Element {
  const x = COL_X[match.round] ?? 0;
  const cy = centerY(match.round, index);
  const y = cy - BOX_H / 2;
  const rows: { name: string; won: boolean }[] = [
    { name: match.a, won: match.winner === "a" },
    { name: match.b, won: match.winner === "b" },
  ];
  return (
    <g>
      <rect x={x} y={y} width={BOX_W} height={BOX_H} rx={8} fill="var(--color-void)" stroke={match.winner ? "rgba(0,210,255,0.35)" : "var(--color-line)"} />
      <line x1={x} x2={x + BOX_W} y1={cy} y2={cy} stroke="var(--color-line)" />
      {rows.map((row, i) => (
        <g key={i}>
          {row.won ? <rect x={x} y={y + i * (BOX_H / 2)} width={3} height={BOX_H / 2} fill="var(--color-volt)" /> : null}
          <text
            x={x + 12}
            y={y + i * (BOX_H / 2) + 18}
            className={row.won ? "fill-volt font-mono text-[12px] font-semibold" : "fill-ink/80 font-mono text-[12px]"}
            opacity={match.winner && !row.won ? 0.45 : 1}
          >
            {row.name}
          </text>
          {row.won ? (
            <text x={x + BOX_W - 12} y={y + i * (BOX_H / 2) + 18} textAnchor="end" className="fill-volt font-mono text-[10px]">
              W
            </text>
          ) : null}
        </g>
      ))}
    </g>
  );
}

/** Single elimination for 8 seeds (QF → SF → F) with elbow connectors; completed matches light the winner path. */
export function BracketPreview({ bracket }: { bracket: readonly BracketMatch[] }): JSX.Element {
  const byRound = [0, 1, 2].map((r) => bracket.filter((m) => m.round === r));
  const height = PAD * 2 + 20 + ROW * 4;
  const width = COL_X[2]! + BOX_W;

  const connectors: JSX.Element[] = [];
  byRound.slice(0, 2).forEach((matches, round) => {
    matches.forEach((m, i) => {
      const x1 = (COL_X[round] ?? 0) + BOX_W;
      const x2 = COL_X[round + 1] ?? 0;
      const mid = x1 + (x2 - x1) / 2;
      const y1 = centerY(round, i);
      const y2 = centerY(round + 1, Math.floor(i / 2));
      connectors.push(
        <path
          key={m.id}
          d={`M${x1} ${y1}H${mid}V${y2}H${x2}`}
          fill="none"
          stroke={m.winner ? "var(--color-volt)" : "var(--color-line)"}
          strokeOpacity={m.winner ? 0.8 : 1}
          strokeWidth={m.winner ? 1.5 : 1}
        />,
      );
    });
  });

  const summary = bracket
    .filter((m) => m.winner)
    .map((m) => `${m.winner === "a" ? m.a : m.b} beat ${m.winner === "a" ? m.b : m.a}`)
    .join("; ");

  return (
    <div className="-mx-1 overflow-x-auto px-1 pb-2" data-lenis-prevent>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full min-w-[560px]"
        role="img"
        aria-label={`Qualifier bracket. ${summary || "No matches played yet."}`}
      >
        {ROUND_LABEL.map((label, r) => (
          <text key={label} x={COL_X[r]} y={PAD + 6} className="fill-mute font-mono text-[10px] tracking-[0.2em] uppercase">
            {label}
          </text>
        ))}
        {connectors}
        {byRound.map((matches) => matches.map((m, i) => <Match key={m.id} match={m} index={i} />))}
      </svg>
    </div>
  );
}
