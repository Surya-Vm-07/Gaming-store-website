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

/** Rehydrates persisted stores after the first client render, so server and client markup match.
 *  Rendered as the first child on purpose: effects run depth-first in tree order, so this fires
 *  before any sibling effect can set() a store and overwrite saved state with defaults. */
function StoreHydrator(): null {
  useEffect(() => {
    void Promise.all([
      useArenaStore.persist.rehydrate(),
      useCartStore.persist.rehydrate(),
      useEsportsStore.persist.rehydrate(),
      useUiStore.persist.rehydrate(),
    ]).then(() => useArenaStore.getState().init(Date.now()));
  }, []);
  return null;
}

/** Mounts global chrome once. */
export function AppProviders({ children }: { children: ReactNode }): JSX.Element {
  return (
    <MotionConfig reducedMotion="user">
      <StoreHydrator />
      <SmoothScroll>{children}</SmoothScroll>
      <CustomCursor />
      <CartDrawer />
      <Toaster />
    </MotionConfig>
  );
}
