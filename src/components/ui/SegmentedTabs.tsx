"use client";

import { useRef, type JSX, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { spring } from "@/lib/motion";
import { useSound } from "@/hooks/useSound";

export interface TabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedTabsProps<T extends string> {
  options: readonly TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Unique per tab bar so active pills never jump between bars. */
  layoutId: string;
  label: string;
  className?: string;
}

/** Tab bar whose active pill slides via layoutId. Scrolls sideways on narrow screens without page overflow. */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  label,
  className,
}: SegmentedTabsProps<T>): JSX.Element {
  const listRef = useRef<HTMLDivElement>(null);
  const play = useSound();

  const select = (next: T) => {
    if (next === value) return;
    play("select");
    onChange(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const idx = options.findIndex((o) => o.value === value);
    let next = -1;
    if (e.key === "ArrowRight") next = (idx + 1) % options.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + options.length) % options.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = options.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const option = options[next];
    if (!option) return;
    select(option.value);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div className={cn("max-w-full overflow-x-auto no-scrollbar", className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="glass inline-flex min-w-max gap-1 rounded-full p-1"
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => select(option.value)}
              onPointerEnter={() => play("tick")}
              className={cn(
                "relative flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors",
                active ? "text-void" : "text-mute hover:text-ink",
              )}
            >
              {active ? (
                <motion.span
                  layoutId={layoutId}
                  className="absolute inset-0 rounded-full bg-volt"
                  transition={spring.snappy}
                  aria-hidden="true"
                />
              ) : null}
              <span className="relative">{option.label}</span>
              {option.count !== undefined ? (
                <span className={cn("relative font-mono text-[11px] tabular-nums", active ? "text-void/70" : "text-mute/70")}>
                  {option.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
