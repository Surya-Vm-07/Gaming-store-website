import type { JSX } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { VENUE } from "@/data/nav";

/** Closing band: oversized headline, one magnetic CTA and the address. */
export function FinalCta(): JSX.Element {
  return (
    <section className="relative overflow-x-clip border-t border-line py-28 md:py-40" aria-labelledby="final-title">
      <div className="pointer-events-none absolute inset-0 [background:radial-gradient(ellipse_60%_50%_at_50%_100%,rgba(0,119,255,0.25),transparent_70%)]" aria-hidden="true" />
      <div className="container-x relative text-center">
        <p className="label text-volt">Doors open 24/7</p>
        <h2 id="final-title" className="mx-auto mt-6 max-w-5xl text-hero font-bold uppercase">
          Your rig is <span className="text-gradient">warm.</span>
        </h2>
        <div className="mt-12 flex justify-center">
          <MagneticButton href="/arena" strength={0.5} className="h-14 px-8 text-base">
            Book a Rig <ArrowUpRight className="size-5" />
          </MagneticButton>
        </div>
        <p className="mt-10 inline-flex items-center gap-2 font-mono text-xs text-mute">
          <MapPin className="size-3.5 text-volt" aria-hidden="true" /> {VENUE.address}
        </p>
      </div>
    </section>
  );
}
