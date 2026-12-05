"use client";

import { useEffect, type JSX, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";
import { useIsTouch, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { useScrollLocked } from "@/store/useUiStore";

/** Stops Lenis while overlays are open and jumps to the top on route change. */
function LenisSync(): null {
  const lenis = useLenis();
  const locked = useScrollLocked();
  const pathname = usePathname();

  useEffect(() => {
    if (!lenis) return;
    if (locked) lenis.stop();
    else lenis.start();
  }, [lenis, locked]);

  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [lenis, pathname]);

  return null;
}

/** Native-scroll lock for touch and reduced-motion visitors, who never get Lenis. */
function NativeLock(): null {
  const locked = useScrollLocked();
  useEffect(() => {
    if (!locked) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, [locked]);
  return null;
}

/** Inertia scroll on desktop only. Lenis drives native scroll position, so motion's useScroll and whileInView keep working. */
export function SmoothScroll({ children }: { children: ReactNode }): JSX.Element {
  const touch = useIsTouch();
  const reduced = usePrefersReducedMotion();

  if (touch || reduced) {
    return (
      <>
        <NativeLock />
        {children}
      </>
    );
  }

  return (
    <ReactLenis root options={{ lerp: 0.1, anchors: { offset: -80 } }}>
      <LenisSync />
      <NativeLock />
      {children}
    </ReactLenis>
  );
}
