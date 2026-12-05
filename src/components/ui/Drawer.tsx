"use client";

import { useId, useRef, type JSX, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { spring } from "@/lib/motion";
import { useHydrated } from "@/hooks/useHydrated";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { useOverlay } from "@/hooks/useOverlay";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  side?: "right" | "left";
  children: ReactNode;
  footer?: ReactNode;
  width?: "md" | "lg";
}

function DrawerPanel({ onClose, title, eyebrow, side = "right", children, footer, width = "md" }: Omit<DrawerProps, "open">): JSX.Element {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const mobile = useIsMobile();
  useOverlay(true, panelRef, onClose);

  const off = mobile ? { y: "100%" } : { x: side === "right" ? "100%" : "-100%" };

  return (
    <div className="fixed inset-0 z-[70]">
      <motion.div
        className="absolute inset-0 bg-void/70 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={off}
        animate={{ x: 0, y: 0 }}
        exit={off}
        transition={spring.soft}
        className={cn(
          "absolute flex flex-col overflow-hidden bg-carbon outline-none",
          "inset-x-0 bottom-0 h-[92vh] rounded-t-drawer border-t border-line",
          "sm:inset-y-0 sm:bottom-auto sm:h-full sm:rounded-none sm:border-t-0",
          side === "right" ? "sm:right-0 sm:left-auto sm:border-l" : "sm:left-0 sm:right-auto sm:border-r",
          width === "md" ? "sm:w-[420px] lg:w-[460px]" : "sm:w-[460px] lg:w-[520px]",
        )}
      >
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-line sm:hidden" aria-hidden="true" />
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 pt-5 pb-4">
          <div>
            {eyebrow ? <p className="label text-volt">{eyebrow}</p> : null}
            <h2 id={titleId} className="mt-1 text-h3 font-bold">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-mute transition-colors hover:border-volt hover:text-volt"
            aria-label="Close"
            data-cursor="snap"
          >
            <X className="size-4" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5" data-lenis-prevent>
          {children}
        </div>
        {footer ? <footer className="border-t border-line bg-carbon/95 px-6 py-5">{footer}</footer> : null}
      </motion.div>
    </div>
  );
}

/** Slide-over: right drawer on desktop, 92vh bottom sheet under 640px. Traps focus, closes on Esc/backdrop. */
export function Drawer({ open, ...rest }: DrawerProps): JSX.Element | null {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return createPortal(<AnimatePresence>{open ? <DrawerPanel key="drawer" {...rest} /> : null}</AnimatePresence>, document.body);
}
