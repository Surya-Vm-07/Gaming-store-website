"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { spring } from "@/lib/motion";
import { useFinePointer } from "@/hooks/useMediaQuery";
import type { CursorVariant } from "@/types/ui";

const RING = 40;
const VARIANTS: readonly CursorVariant[] = ["default", "link", "view", "book", "snap"];
const TARGETS = "[data-cursor], a, button, [role='button'], [role='tab'], select, label, input[type='checkbox']";

interface SnapRect {
  w: number;
  h: number;
  radius: string;
}

function isVariant(v: string | undefined): v is CursorVariant {
  return VARIANTS.includes(v as CursorVariant);
}

function CursorInner(): JSX.Element {
  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);
  const targetX = useMotionValue(-100);
  const targetY = useMotionValue(-100);
  const ringX = useSpring(targetX, spring.cursor);
  const ringY = useSpring(targetY, spring.cursor);
  const [variant, setVariant] = useState<CursorVariant>("default");
  const [snap, setSnap] = useState<SnapRect | null>(null);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const snapEl = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setVisible(true);
      dotX.set(e.clientX);
      dotY.set(e.clientY);
      const el = snapEl.current;
      if (el) {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        targetX.set(cx + (e.clientX - cx) * 0.12);
        targetY.set(cy + (e.clientY - cy) * 0.12);
      } else {
        targetX.set(e.clientX);
        targetY.set(e.clientY);
      }
    };

    const onOver = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>(TARGETS) : null;
      if (!target || target.closest("[data-cursor='default']")) {
        snapEl.current = null;
        setSnap(null);
        setVariant("default");
        return;
      }
      const declared = target.dataset.cursor;
      const next: CursorVariant = isVariant(declared) ? declared : "link";
      if (next === "snap") {
        const r = target.getBoundingClientRect();
        snapEl.current = target;
        setSnap({ w: r.width + 8, h: r.height + 8, radius: getComputedStyle(target).borderRadius || "12px" });
      } else {
        snapEl.current = null;
        setSnap(null);
      }
      setVariant(next);
    };

    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dotX, dotY, targetX, targetY]);

  const size = snap ? null : variant === "link" ? 64 : variant === "view" || variant === "book" ? 88 : RING;
  const label = variant === "view" ? "VIEW" : variant === "book" ? "BOOK" : null;
  const filled = variant === "view" || variant === "book";

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[100] transition-opacity duration-200"
        style={{ x: ringX, y: ringY, opacity: visible ? 1 : 0 }}
      >
        <motion.div
          className="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center border border-volt/70"
          initial={false}
          animate={{
            width: snap ? snap.w : (size ?? RING),
            height: snap ? snap.h : (size ?? RING),
            borderRadius: snap ? snap.radius : "9999px",
            backgroundColor: filled ? "rgba(0,210,255,0.92)" : "rgba(0,210,255,0)",
            scale: pressed ? 0.88 : 1,
          }}
          transition={spring.snappy}
        >
          <AnimatePresence>
            {label ? (
              <motion.span
                key={label}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                className="font-mono text-[11px] font-bold tracking-[0.2em] text-void"
              >
                {label}
              </motion.span>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </motion.div>
      {/* Its own fixed layer so mix-blend-mode reaches the page beneath. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[101] -mt-1 -ml-1 size-2 rounded-full bg-white mix-blend-difference"
        style={{ x: dotX, y: dotY, opacity: visible && !filled ? 1 : 0 }}
      />
    </>
  );
}

/** 8px dot + 40px spring ring. Mounts only on hover-capable fine pointers; touch keeps the system cursor. */
export function CustomCursor(): JSX.Element | null {
  const fine = useFinePointer();
  return fine ? <CursorInner /> : null;
}
