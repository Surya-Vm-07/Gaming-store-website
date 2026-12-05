"use client";

import type { JSX } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { formatINR } from "@/lib/format";
import type { Quote } from "@/types/arena";

/** Line items, subtotal, GST 18% and total, all from lib/pricing. Totals tween. */
export function BookingSummary({ quote }: { quote: Quote }): JSX.Element {
  return (
    <div className="space-y-3">
      <ul className="space-y-1.5 font-mono text-xs">
        {quote.lines.map((line) => (
          <li key={line.label} className="flex justify-between gap-3 text-mute">
            <span className="truncate">{line.label}</span>
            <span className="text-ink/90">{formatINR(line.amount)}</span>
          </li>
        ))}
      </ul>
      <dl className="space-y-1.5 border-t border-line pt-3 font-mono text-sm">
        <div className="flex justify-between text-mute">
          <dt>Subtotal</dt>
          <dd>
            <AnimatedNumber value={quote.subtotal} format="inr" countUp={false} />
          </dd>
        </div>
        <div className="flex justify-between text-mute">
          <dt>GST 18%</dt>
          <dd>
            <AnimatedNumber value={quote.gst} format="inr" countUp={false} />
          </dd>
        </div>
        <div className="flex items-baseline justify-between pt-1 text-ink">
          <dt className="font-display text-base font-semibold">Total</dt>
          <dd className="text-xl font-semibold">
            <AnimatedNumber value={quote.total} format="inr" countUp={false} />
          </dd>
        </div>
      </dl>
    </div>
  );
}
