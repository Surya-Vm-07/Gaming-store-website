import { createElement, type JSX } from "react";
import { cn } from "@/lib/cn";

interface KineticTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  /** Seconds before the first character rises. */
  delay?: number;
  /** Per-character stagger in seconds. */
  step?: number;
}

/** Words then characters rise from 110% with an 18ms stagger. Pure CSS, so it plays at first
 *  paint with no JavaScript and collapses to instant under reduced motion. */
export function KineticText({ text, as = "h2", className, delay = 0, step = 0.018 }: KineticTextProps): JSX.Element {
  let index = 0;
  const words = text.split(" ");
  return createElement(
    as,
    { className: cn("relative", className) },
    <span className="sr-only">{text}</span>,
    <span aria-hidden="true">
      {words.map((word, wi) => (
        <span key={`${word}-${wi}`} className="inline-block whitespace-nowrap">
          {Array.from(word).map((char) => {
            const i = index++;
            return (
              <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <span
                  className="inline-block animate-rise"
                  style={{ animationDelay: `${(delay + i * step).toFixed(3)}s` }}
                >
                  {char}
                </span>
              </span>
            );
          })}
          {wi < words.length - 1 ? <span className="inline-block">&nbsp;</span> : null}
        </span>
      ))}
    </span>,
  );
}
