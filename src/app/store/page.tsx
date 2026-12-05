import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { StoreExperience } from "@/components/store/StoreExperience";

export const metadata: Metadata = {
  title: "Store · Pro hardware",
  description: "Flagship GPUs, rapid-trigger keyboards, ultralight mice and 500Hz monitors. Reserve online, pick up at the arena.",
};

function StoreSkeleton() {
  return (
    <div className="container-x space-y-14 pb-24" aria-hidden="true">
      <div className="h-[520px] rounded-card border border-line bg-graphite/40 lg:h-[460px]" />
      <div className="h-11 w-96 max-w-full rounded-full border border-line bg-graphite/40" />
    </div>
  );
}

export default function StorePage() {
  return (
    <>
      <PageHeader
        eyebrow="Pro shop · 16 items"
        title="Gear up"
        subtitle="The hardware on our floor, on your desk. Every price includes GST; reserve online and collect it at the arena in two hours."
      />
      <Suspense fallback={<StoreSkeleton />}>
        <StoreExperience />
      </Suspense>
    </>
  );
}
