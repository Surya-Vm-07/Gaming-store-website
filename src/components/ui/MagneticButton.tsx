"use client";

import { useRef, type JSX, type ReactNode } from "react";
import Link from "next/link";
import { motion, useTransform } from "motion/react";
import { useMagnetic } from "@/hooks/useMagnetic";
import { useSound } from "@/hooks/useSound";
import { cn } from "@/lib/cn";
import type { CursorVariant } from "@/types/ui";

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  /** Fraction of the pointer offset the button follows (clamped to 14px). */
  strength?: number;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  cursor?: CursorVariant;
  "aria-label"?: string;
}

const VARIANTS = {
  primary:
    "bg-volt text-void shadow-volt hover:bg-ink focus-visible:bg-ink disabled:bg-graphite disabled:text-mute disabled:shadow-none",
  ghost: "glass text-ink hover:border-volt/60 hover:text-volt disabled:text-mute",
} as const;

/** CTA that leans toward the pointer; its label moves at half that for depth. */
export function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  strength = 0.35,
  className,
  type = "button",
  disabled = false,
  cursor = "link",
  "aria-label": ariaLabel,
}: MagneticButtonProps): JSX.Element {
  const ref = useRef<HTMLSpanElement>(null);
  const { x, y } = useMagnetic(ref, disabled ? 0 : strength);
  const innerX = useTransform(x, (v) => v / 2);
  const innerY = useTransform(y, (v) => v / 2);
  const play = useSound();

  const classes = cn(
    "relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-sm font-semibold tracking-wide transition-colors duration-200 disabled:cursor-not-allowed",
    VARIANTS[variant],
    className,
  );
  const label = (
    <motion.span className="relative z-10 inline-flex items-center gap-2" style={{ x: innerX, y: innerY }}>
      {children}
    </motion.span>
  );

  return (
    <motion.span
      ref={ref}
      className="inline-flex"
      style={{ x, y }}
      onPointerEnter={() => {
        if (!disabled) play("tick");
      }}
    >
      {href ? (
        <Link href={href} className={classes} data-cursor={cursor} aria-label={ariaLabel} onClick={onClick}>
          {label}
        </Link>
      ) : (
        <button
          type={type}
          className={classes}
          data-cursor={cursor}
          aria-label={ariaLabel}
          onClick={onClick}
          disabled={disabled}
        >
          {label}
        </button>
      )}
    </motion.span>
  );
}
