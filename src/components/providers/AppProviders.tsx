"use client";

import { useEffect, type JSX, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { SmoothScroll } from "./SmoothScroll";
import { CustomCursor } from "@/components/cursor/CustomCursor";
import { CartDrawer } from "@/components/store/CartDrawer";
import { Toaster } from "@/components/ui/Toaster";
import { useArenaStore } from "@/store/useArenaStore";
import { useCartStore } from "@/store/useCartStore";
import { useEsportsStore } from "@/store/useEsportsStore";
import { useUiStore } from "@/store/useUiStore";

/** Mounts global chrome once and rehydrates persisted stores after the first client render,
 *  so server and client markup always match. */
export function AppProviders({ children }: { children: ReactNode }): JSX.Element {
  useEffect(() => {
    void Promise.all([
      useArenaStore.persist.rehydrate(),
      useCartStore.persist.rehydrate(),
      useEsportsStore.persist.rehydrate(),
      useUiStore.persist.rehydrate(),
    ]).then(() => useArenaStore.getState().init(Date.now()));
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>{children}</SmoothScroll>
      <CustomCursor />
      <CartDrawer />
      <Toaster />
    </MotionConfig>
  );
}
