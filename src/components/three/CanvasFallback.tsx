import type { JSX } from "react";
import { cn } from "@/lib/cn";

/** Static SVG core with a CSS pulse. Same footprint as the canvas so nothing shifts when WebGL arrives. */
export function CanvasFallback({ className }: { className?: string }): JSX.Element {
  return (
    <div className={cn("absolute inset-0 grid place-items-center", className)} aria-hidden="true">
      <div className="relative aspect-square w-[min(70%,420px)]">
        <div className="absolute inset-[22%] rounded-full bg-volt/25 blur-3xl motion-safe:animate-pulse" />
        <svg viewBox="0 0 200 200" className="relative size-full">
          <g fill="none" stroke="var(--color-volt)" strokeOpacity="0.5">
            <ellipse cx="100" cy="100" rx="92" ry="30" transform="rotate(-24 100 100)" />
            <ellipse cx="100" cy="100" rx="84" ry="26" transform="rotate(38 100 100)" stroke="var(--color-ultra)" />
          </g>
          <path
            d="M100 34 157 67v66l-57 33-57-33V67z"
            fill="var(--color-volt)"
            fillOpacity="0.08"
            stroke="var(--color-volt)"
            strokeOpacity="0.7"
          />
          <path d="M100 34v132M43 67l114 66M157 67 43 133" stroke="var(--color-volt)" strokeOpacity="0.18" />
          <circle cx="100" cy="100" r="16" fill="var(--color-volt)" fillOpacity="0.85" />
        </svg>
      </div>
    </div>
  );
}
