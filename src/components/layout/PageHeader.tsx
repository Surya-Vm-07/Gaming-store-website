import type { JSX } from "react";
import { KineticText } from "@/components/ui/KineticText";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
}

/** Route header with a kinetic title over a faint grid. */
export function PageHeader({ eyebrow, title, subtitle }: PageHeaderProps): JSX.Element {
  return (
    <header className="relative overflow-x-clip pt-32 pb-10 md:pt-40 md:pb-14">
      <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,#000_20%,transparent_70%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] max-w-full -translate-x-1/2 rounded-full bg-deep/20 blur-[120px]" aria-hidden="true" />
      <div className="container-x relative">
        <p className="label text-volt">{eyebrow}</p>
        <KineticText as="h1" text={title} className="mt-4 text-h2 font-bold uppercase" />
        <p className="mt-5 max-w-2xl text-mute">{subtitle}</p>
      </div>
    </header>
  );
}
