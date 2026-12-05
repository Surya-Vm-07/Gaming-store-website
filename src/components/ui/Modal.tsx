"use client";

import { useId, useRef, type JSX, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { spring } from "@/lib/motion";
import { useHydrated } from "@/hooks/useHydrated";
import { useOverlay } from "@/hooks/useOverlay";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
}

function ModalPanel({ onClose, title, eyebrow, children }: Omit<ModalProps, "open">): JSX.Element {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useOverlay(true, panelRef, onClose);

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-4">
      <motion.div
        className="absolute inset-0 bg-void/75 backdrop-blur-sm"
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
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={spring.soft}
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-drawer border border-line bg-carbon outline-none"
      >
        <header className="flex items-start justify-between gap-4 px-6 pt-6 pb-2">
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
        <div className="overflow-y-auto overscroll-contain px-6 pt-2 pb-6" data-lenis-prevent>
          {children}
        </div>
      </motion.div>
    </div>
  );
}

/** Centered dialog with the same contract as Drawer. */
export function Modal({ open, ...rest }: ModalProps): JSX.Element | null {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return createPortal(<AnimatePresence>{open ? <ModalPanel key="modal" {...rest} /> : null}</AnimatePresence>, document.body);
}
