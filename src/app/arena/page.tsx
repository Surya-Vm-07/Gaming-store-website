import { Suspense } from "react";
import type { Metadata } from "next";
import { ArenaExperience } from "@/components/arena/ArenaExperience";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Arena · Book a rig",
  description: "Live floor plan of all 60 rigs. See what is free right now and reserve a Pro FPS, VIP or console station.",
};

function ArenaSkeleton() {
  return (
    <div className="container-x pb-24 md:pb-36" aria-hidden="true">
      <div className="h-[104px] rounded-card border border-line bg-graphite/40 sm:h-[92px]" />
      <div className="mt-8 h-11 w-80 max-w-full rounded-full border border-line bg-graphite/40" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="aspect-[1200/760] rounded-card border border-line bg-graphite/40" />
        <div className="h-40 rounded-card border border-line bg-graphite/40" />
      </div>
    </div>
  );
}

export default function ArenaPage() {
  return (
    <>
      <PageHeader
        eyebrow="Live floor · 60 rigs"
        title="Pick your station"
        subtitle="Every rig on the floor, live. Hover for specs, click a glowing station to reserve it. Bookings hold for you and survive a reload."
      />
      <Suspense fallback={<ArenaSkeleton />}>
        <ArenaExperience />
      </Suspense>
    </>
  );
}
