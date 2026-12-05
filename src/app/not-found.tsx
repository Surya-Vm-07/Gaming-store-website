import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "Signal lost" };

export default function NotFound() {
  return (
    <section className="relative grid min-h-[100svh] place-items-center overflow-x-clip">
      <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(circle,#000_10%,transparent_65%)]" aria-hidden="true" />
      <div className="container-x relative text-center">
        <p className="label text-status-held">Error 404 · No route to host</p>
        <h1 className="relative mt-6 text-hero font-bold uppercase">
          <span className="relative inline-block">
            Signal lost
            <span aria-hidden="true" className="absolute inset-0 animate-glitch text-volt mix-blend-screen">
              Signal lost
            </span>
            <span aria-hidden="true" className="absolute inset-0 animate-glitch text-ultra mix-blend-screen [animation-delay:-1.3s]">
              Signal lost
            </span>
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-md text-mute">
          This page dropped off the network. The arena, store and brackets are all still online.
        </p>
        <Link
          href="/"
          className="mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-volt px-6 font-semibold text-void shadow-volt"
        >
          <ArrowLeft className="size-4" /> Back to base
        </Link>
        <p className="mt-8 font-mono text-xs text-mute">ERR_NX_404 · PING ∞ ms</p>
      </div>
    </section>
  );
}
