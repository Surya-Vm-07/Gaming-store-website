"use client";

import { useEffect, type JSX } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { spring } from "@/lib/motion";
import { useUiStore } from "@/store/useUiStore";
import type { Toast } from "@/types/ui";

const TONES = {
  info: { icon: Info, className: "text-volt" },
  success: { icon: CheckCircle2, className: "text-volt" },
  error: { icon: AlertCircle, className: "text-status-held" },
} as const;

function ToastItem({ toast }: { toast: Toast }): JSX.Element {
  const dismiss = useUiStore((s) => s.dismiss);
  const { icon: Icon, className } = TONES[toast.tone];

  useEffect(() => {
    const id = setTimeout(() => dismiss(toast.id), 4000);
    return () => clearTimeout(id);
  }, [toast.id, dismiss]);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
      transition={spring.soft}
      className="pointer-events-auto flex w-full items-start gap-3 rounded-card border border-line bg-carbon/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-xl"
    >
      <Icon className={cn("mt-0.5 size-5 shrink-0", className)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.body ? <p className="mt-0.5 font-mono text-xs text-mute">{toast.body}</p> : null}
      </div>
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        className="-m-1 grid size-7 place-items-center rounded-full text-mute hover:text-ink"
        aria-label="Dismiss notification"
      >
        <X className="size-3.5" />
      </button>
    </motion.li>
  );
}

/** Bottom-right stack (bottom-center on mobile); each toast auto-dismisses after 4s. */
export function Toaster(): JSX.Element {
  const toasts = useUiStore((s) => s.toasts);
  return (
    <ol
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[360px] sm:items-end"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} />
        ))}
      </AnimatePresence>
    </ol>
  );
}
