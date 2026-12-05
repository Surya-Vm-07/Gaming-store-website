import type { JSX } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { STATS } from "@/data/stats";

/** Proof strip: four numbers from data that count up when they scroll in. */
export function StatsStrip(): JSX.Element {
  return (
    <section id="stats" className="border-y border-line bg-carbon/60" aria-label="Arena in numbers">
      <dl className="container-x grid grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat, i) => (
          <div
            key={stat.label}
            className="flex flex-col gap-2 border-line px-1 py-8 odd:border-r sm:px-6 md:py-12 lg:border-r lg:last:border-r-0 [&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0"
          >
            <dt className="label order-2 text-mute">{stat.label}</dt>
            <dd className="order-1 font-mono text-[clamp(2.25rem,1.6rem+2.6vw,3.75rem)] leading-none font-semibold tabular-nums">
              <span className={i === 2 ? "text-volt" : undefined}>
                {i === 2 ? "RTX " : null}
                <AnimatedNumber value={stat.value} format="plain" />
              </span>
              <span className="text-mute">{stat.suffix}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
