"use client";

import type { JSX, ReactNode } from "react";
import { motion } from "motion/react";
import { dur, ease } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article";
}

/** Fades and rises 24px the first time 30% of it scrolls into view. */
export function Reveal({ children, className, delay = 0, as = "div" }: RevealProps): JSX.Element {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: dur.slow, ease: ease.out, delay }}
    >
      {children}
    </Tag>
  );
}
