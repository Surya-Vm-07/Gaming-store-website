"use client";

import { useMemo, useState, type JSX } from "react";
import { motion } from "motion/react";
import { Cpu, MonitorSmartphone, Sparkles } from "lucide-react";
import { AddonPicker } from "./AddonPicker";
import { BookingSummary } from "./BookingSummary";
import { DurationPicker } from "./DurationPicker";
import { Drawer } from "@/components/ui/Drawer";
import { START_OFFSETS, ZONE_BY_ID } from "@/data/zones";
import { useSound } from "@/hooks/useSound";
import { cn } from "@/lib/cn";
import { formatClock, formatINR } from "@/lib/format";
import { spring } from "@/lib/motion";
import { quoteBooking } from "@/lib/pricing";
import { useArenaStore, useStation } from "@/store/useArenaStore";
import { useUiStore } from "@/store/useUiStore";
import type { BookingDraft, DurationId, Station, StartOffset } from "@/types/arena";

function BookingForm({ station, onDone }: { station: Station; onDone: () => void }): JSX.Element {
  const [durationId, setDurationId] = useState<DurationId>("2h");
  const [startOffset, setStartOffset] = useState<StartOffset>(0);
  const [addons, setAddons] = useState<Record<string, number>>({});
  const book = useArenaStore((s) => s.book);
  const toast = useUiStore((s) => s.toast);
  const play = useSound();
  const zone = ZONE_BY_ID[station.zone];

  const draft: BookingDraft = useMemo(
    () => ({
      stationId: station.id,
      durationId,
      startOffset,
      addons: Object.entries(addons).map(([addonId, qty]) => ({ addonId, qty })),
    }),
    [station.id, durationId, startOffset, addons],
  );
  const quote = quoteBooking(draft, zone);
  const available = station.status === "available";

  const confirm = () => {
    const booking = book(draft);
    if (!booking) {
      play("error");
      toast({ tone: "error", title: `${station.id} was just taken`, body: "Pick another rig on the map" });
      onDone();
      return;
    }
    play("success");
    toast({
      tone: "success",
      title: `${station.id} reserved`,
      body: `${booking.id} · starts ${formatClock(booking.startsAt)} · ${formatINR(booking.total)}`,
    });
    onDone();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-7 pb-4">
        <section className="rounded-input border border-line bg-graphite/50 p-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-2xl font-semibold">{station.id}</p>
            <p className="font-mono text-sm">
              <span className="text-ink">{formatINR(zone.ratePerHour)}</span>
              <span className="text-mute">/hr</span>
            </p>
          </div>
          <ul className="mt-3 space-y-1.5 font-mono text-xs text-mute">
            <li className="flex items-center gap-2">
              <Cpu className="size-3.5 text-volt" aria-hidden="true" /> {station.specs.gpu} · {station.specs.cpu} · {station.specs.ram}
            </li>
            <li className="flex items-center gap-2">
              <MonitorSmartphone className="size-3.5 text-volt" aria-hidden="true" /> {station.specs.display} · {station.specs.refreshHz}Hz
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="size-3.5 text-volt" aria-hidden="true" /> {station.specs.peripherals.join(" · ")}
            </li>
          </ul>
        </section>

        <DurationPicker value={durationId} onChange={setDurationId} />

        <fieldset>
          <legend className="label text-mute">Start</legend>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Start time">
            {START_OFFSETS.map((o) => {
              const active = o.value === startOffset;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    if (active) return;
                    play("select");
                    setStartOffset(o.value);
                  }}
                  className={cn(
                    "relative h-10 rounded-full border px-4 font-mono text-sm transition-colors",
                    active ? "border-transparent text-void" : "border-line hover:border-volt/50",
                  )}
                >
                  {active ? (
                    <motion.span layoutId="start-chip" className="absolute inset-0 rounded-full bg-volt" transition={spring.snappy} aria-hidden="true" />
                  ) : null}
                  <span className="relative">{o.label}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <AddonPicker value={addons} onChange={(id, qty) => setAddons((prev) => ({ ...prev, [id]: qty }))} />
      </div>

      <div className="sticky bottom-0 -mx-6 mt-auto border-t border-line bg-carbon px-6 pt-5 pb-1">
        <BookingSummary quote={quote} />
        <button
          type="button"
          onClick={confirm}
          disabled={!available}
          className="mt-5 flex h-12 w-full items-center justify-center rounded-full bg-volt font-semibold text-void shadow-volt transition-colors hover:bg-ink disabled:bg-graphite disabled:text-mute disabled:shadow-none"
        >
          {available ? `Confirm · ${formatINR(quote.total)}` : "No longer available"}
        </button>
      </div>
    </div>
  );
}

/** Reservation flow in a right drawer (bottom sheet on phones). Confirm flips the node to reserved on the map. */
export function BookingDrawer({ stationId, onClose }: { stationId: string | null; onClose: () => void }): JSX.Element {
  const live = useStation(stationId);
  // Keep the last station while the drawer slides out so its content doesn't blank mid-exit.
  const [shown, setShown] = useState<Station | undefined>(live);
  if (live && live !== shown) setShown(live);
  const zone = shown ? ZONE_BY_ID[shown.zone] : null;
  return (
    <Drawer
      open={Boolean(live)}
      onClose={onClose}
      eyebrow={zone ? `${zone.name} · Book a rig` : "Book a rig"}
      title={shown ? `Reserve ${shown.id}` : "Reserve"}
    >
      {shown ? <BookingForm key={shown.id} station={shown} onDone={onClose} /> : null}
    </Drawer>
  );
}
