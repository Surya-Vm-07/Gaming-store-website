import type { JSX } from "react";
import { cn } from "@/lib/cn";

/** Hexagonal "N" core + wordmark. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }): JSX.Element {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <path d="M16 2 28.1 9v14L16 30 3.9 23V9z" fill="none" stroke="var(--color-volt)" strokeWidth="1.6" />
        <path d="M16 7.5 23.4 11.8v8.4L16 24.5l-7.4-4.3v-8.4z" fill="var(--color-volt)" fillOpacity="0.12" />
        <path d="M11.6 21V11l8.8 10V11" fill="none" stroke="var(--color-volt)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {compact ? null : (
        <span className="font-display text-[15px] leading-none font-bold tracking-[0.22em] max-[399px]:tracking-[0.14em] max-[359px]:hidden">
          NEXUS<span className="text-volt">·</span>ARENA
        </span>
      )}
    </span>
  );
}
