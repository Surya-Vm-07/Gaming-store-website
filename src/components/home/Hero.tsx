"use client";

import { useRef, type JSX, type PointerEvent } from "react";
import dynamic from "next/dynamic";
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CanvasFallback } from "@/components/three/CanvasFallback";
import { KineticText } from "@/components/ui/KineticText";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { StatusPill } from "@/components/ui/StatusPill";
import { useFinePointer, useIsMobile, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { useWebGLTier } from "@/hooks/useWebGLTier";
import { spring } from "@/lib/motion";

const HeroCanvas = dynamic(() => import("@/components/three/HeroCanvas"), {
  ssr: false,
  loading: () => <CanvasFallback />,
});

/** Full-viewport hero: HTML text paints first (it is the LCP), the WebGL core loads lazily behind it. */
export function Hero(): JSX.Element {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const canvasOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const onScreen = useInView(ref, { amount: 0 });
  const mobile = useIsMobile();
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const live3d = useWebGLTier() === "hardware";
  const lenis = useLenis();

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, spring.soft);
  const sy = useSpring(py, spring.soft);
  const nearX = useTransform(sx, (v) => v * -16);
  const nearY = useTransform(sy, (v) => v * -16);
  const farX = useTransform(sx, (v) => v * -8);
  const farY = useTransform(sy, (v) => v * -8);

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!fine || reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  const scrollNext = () => {
    if (lenis) lenis.scrollTo("#stats", { offset: -80 });
    else document.getElementById("stats")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section
      ref={ref}
      onPointerMove={onPointerMove}
      className="relative flex min-h-[100svh] items-center overflow-x-clip pt-24 pb-20"
      aria-labelledby="hero-title"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="grid-lines absolute -inset-y-16 inset-x-0 animate-grid-drift [mask-image:radial-gradient(ellipse_70%_60%_at_60%_45%,#000_20%,transparent_75%)]" />
        <div className="absolute top-1/3 left-[62%] h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-deep/25 blur-[140px]" />
        <div className="absolute right-[-10%] bottom-0 h-80 w-80 rounded-full bg-ultra/20 blur-[120px]" />
      </div>

      <motion.div
        className="absolute inset-0 sm:left-1/2 lg:left-[45%]"
        style={{ opacity: canvasOpacity }}
      >
        <div className="absolute inset-0 opacity-60 sm:opacity-100">
          {live3d ? (
            <HeroCanvas
              eventSource={ref}
              progress={scrollYProgress}
              active={onScreen}
              particles={mobile ? 600 : 1200}
              reducedMotion={reduced}
            />
          ) : (
            <CanvasFallback />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-void/30 via-void/70 to-void/50 sm:hidden" aria-hidden="true" />
      </motion.div>

      <div className="container-x relative">
        <div className="max-w-full sm:max-w-[56%] lg:max-w-[54%]">
          <motion.div style={{ x: farX, y: farY }}>
            <StatusPill variant="live" />
          </motion.div>
          <motion.div style={{ x: nearX, y: nearY }}>
            <KineticText
              as="h1"
              text="PLAY AT THE APEX"
              className="mt-6 text-hero font-bold"
              delay={0.1}
            />
          </motion.div>
          <motion.p
            style={{ x: farX, y: farY }}
            className="mt-6 max-w-lg text-body text-mute"
          >
            <span id="hero-title" className="sr-only">
              NEXUS ARENA
            </span>
            Sixty tournament rigs on 360Hz panels, closed VIP pods with RTX 5090-class cards, and a store
            stocked with the gear the pros actually use. Book a station in seconds.
          </motion.p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <MagneticButton href="/arena" className="w-full sm:w-auto" cursor="link">
              Book a Rig <ArrowUpRight className="size-4" />
            </MagneticButton>
            <MagneticButton href="/store" variant="ghost" className="w-full sm:w-auto" cursor="link">
              Explore Gear
            </MagneticButton>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={scrollNext}
        className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-mute transition-colors hover:text-volt"
        aria-label="Scroll to the next section"
      >
        <span className="label">Scroll</span>
        <ArrowDown className="size-4 motion-safe:animate-bounce" />
      </button>
    </section>
  );
}
