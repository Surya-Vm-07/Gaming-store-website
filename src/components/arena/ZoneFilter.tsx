"use client";

import type { JSX } from "react";
import { SegmentedTabs, type TabOption } from "@/components/ui/SegmentedTabs";
import { ZONES } from "@/data/zones";
import type { ZoneId } from "@/types/arena";

type Filter = ZoneId | "all";

const OPTIONS: readonly TabOption<Filter>[] = [
  { value: "all", label: "All" },
  ...ZONES.map((z) => ({ value: z.id, label: z.name === "Console Lounge" ? "Console" : z.name })),
];

/** All / Pro FPS / VIP Pods / Console. The parent writes the choice to ?zone= without a scroll jump. */
export function ZoneFilter({ value, onChange }: { value: Filter; onChange: (zone: Filter) => void }): JSX.Element {
  return <SegmentedTabs options={OPTIONS} value={value} onChange={onChange} layoutId="zone-filter" label="Filter the floor by zone" />;
}
