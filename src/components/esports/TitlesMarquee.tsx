import { Fragment, type JSX } from "react";
import { Marquee } from "@/components/ui/Marquee";
import { TITLES } from "@/data/titles";

/** Supported games as text wordmarks in the display font, separated by volt diamonds. No logos. */
export function TitlesMarquee(): JSX.Element {
  return (
    <section className="overflow-x-clip border-y border-line bg-carbon/60 py-8 md:py-10" aria-label="Supported games">
      <Marquee speed={60} label="Supported games">
        {TITLES.map((title) => (
          <Fragment key={title}>
            <span className="px-6 text-[clamp(1.75rem,1.2rem+2.4vw,3.5rem)] leading-none font-bold whitespace-nowrap text-ink/85 uppercase md:px-10">
              {title}
            </span>
            <span className="text-xl text-volt" aria-hidden="true">
              ◆
            </span>
          </Fragment>
        ))}
      </Marquee>
    </section>
  );
}
