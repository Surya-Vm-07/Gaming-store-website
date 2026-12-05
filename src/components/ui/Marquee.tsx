import type { JSX, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface MarqueeProps {
  children: ReactNode;
  /** Seconds for one full loop. */
  speed?: number;
  reverse?: boolean;
  className?: string;
  label?: string;
}

/** Infinite strip: children are rendered twice and slide -50% on a CSS transform loop. */
export function Marquee({ children, speed = 40, reverse = false, className, label }: MarqueeProps): JSX.Element {
  return (
    <div className={cn("group relative overflow-hidden mask-fade-x", className)} role="region" aria-label={label}>
      <div
        className="flex w-max animate-marquee group-hover:[animation-play-state:paused]"
        style={{ "--marquee-duration": `${speed}s`, animationDirection: reverse ? "reverse" : "normal" }}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
