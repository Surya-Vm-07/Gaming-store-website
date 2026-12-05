import type { JSX } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Marquee } from "@/components/ui/Marquee";
import { LEADERBOARD } from "@/data/leaderboard";
import { cn } from "@/lib/cn";
import type { LeaderboardEntry } from "@/types/esports";

function Entry({ entry }: { entry: LeaderboardEntry }): JSX.Element {
  const up = entry.delta >= 0;
  return (
    <div className="mx-2 flex items-center gap-4 rounded-full border border-line bg-graphite/50 py-2 pr-5 pl-2 font-mono text-sm whitespace-nowrap">
      <span
        className={cn(
          "grid size-8 place-items-center rounded-full text-xs font-semibold",
          entry.rank <= 3 ? "bg-volt text-void" : "bg-void text-mute",
        )}
      >
        {String(entry.rank).padStart(2, "0")}
      </span>
      <span className="font-display text-base font-bold text-ink">{entry.handle}</span>
      <span className="text-mute">{entry.title}</span>
      <span className="text-ink tabular-nums">{entry.rating}</span>
      <span className={cn("inline-flex items-center gap-0.5 tabular-nums", up ? "text-volt" : "text-status-held")}>
        {up ? <ArrowUp className="size-3" aria-hidden="true" /> : <ArrowDown className="size-3" aria-hidden="true" />}
        <span className="sr-only">{up ? "up" : "down"}</span>
        {Math.abs(entry.delta)}
      </span>
    </div>
  );
}

/** Two marquee rows in opposite directions: rank, handle, title, rating and delta. */
export function LeaderboardMarquee({ heading = true }: { heading?: boolean }): JSX.Element {
  const half = Math.ceil(LEADERBOARD.length / 2);
  return (
    <section className="overflow-x-clip py-16 md:py-24" aria-labelledby={heading ? "leaderboard-title" : undefined}>
      {heading ? (
        <div className="container-x mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label text-volt">Season 4 · Live ladder</p>
            <h2 id="leaderboard-title" className="mt-3 text-h2 font-bold uppercase">
              Top of the arena
            </h2>
          </div>
          <p className="font-mono text-xs text-mute">Ratings update after every bracket match</p>
        </div>
      ) : null}
      <div className="space-y-3">
        <Marquee speed={48} label="Leaderboard, ranks 1 to 6">
          {LEADERBOARD.slice(0, half).map((e) => (
            <Entry key={e.handle} entry={e} />
          ))}
        </Marquee>
        <Marquee speed={54} reverse label="Leaderboard, ranks 7 to 12">
          {LEADERBOARD.slice(half).map((e) => (
            <Entry key={e.handle} entry={e} />
          ))}
        </Marquee>
      </div>
    </section>
  );
}
