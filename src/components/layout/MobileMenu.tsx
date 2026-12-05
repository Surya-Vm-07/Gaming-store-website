"use client";

import { useCallback, useEffect, useRef, type JSX } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { Logo } from "./Logo";
import { NAV_LINKS, VENUE } from "@/data/nav";
import { useOverlay } from "@/hooks/useOverlay";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";
import { useUiStore } from "@/store/useUiStore";

function MenuPanel({ onClose }: { onClose: () => void }): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useOverlay(true, ref, onClose);

  return (
    <motion.div
      ref={ref}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      tabIndex={-1}
      className="fixed inset-0 z-[65] flex flex-col bg-void/95 backdrop-blur-xl outline-none lg:hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
    >
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="container-x relative flex h-16 items-center justify-between">
        <Logo />
        <button
          type="button"
          onClick={onClose}
          className="grid size-10 place-items-center rounded-full border border-line"
          aria-label="Close menu"
        >
          <X className="size-4" />
        </button>
      </div>
      <nav className="container-x relative flex flex-1 flex-col justify-center" aria-label="Mobile">
        <ul className="space-y-1">
          {NAV_LINKS.map((link, i) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <li key={link.href} className="overflow-hidden">
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.6, ease: ease.out, delay: 0.06 + i * 0.06 }}
                >
                  <Link
                    href={link.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-baseline justify-between border-b border-line py-4 text-[clamp(2.5rem,12vw,4rem)] leading-none font-bold tracking-tight",
                      active ? "text-volt" : "text-ink",
                    )}
                  >
                    {link.label}
                    <span className="font-mono text-sm text-mute">0{i + 1}</span>
                  </Link>
                </motion.div>
              </li>
            );
          })}
        </ul>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: ease.out, delay: 0.35 }}
          className="mt-10 space-y-2"
        >
          <Link
            href="/arena"
            onClick={onClose}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-volt px-6 font-semibold text-void"
          >
            Book a Rig <ArrowUpRight className="size-4" />
          </Link>
          <p className="pt-4 font-mono text-xs text-mute">
            {VENUE.hours} · {VENUE.shortAddress}
          </p>
        </motion.div>
      </nav>
    </motion.div>
  );
}

/** Full-screen nav overlay: staggered links, closes on route change and Esc, focus trapped while open. */
export function MobileMenu(): JSX.Element {
  const open = useUiStore((s) => s.menuOpen);
  const setMenu = useUiStore((s) => s.setMenu);
  const pathname = usePathname();
  const close = useCallback(() => setMenu(false), [setMenu]);

  useEffect(() => {
    useUiStore.getState().setMenu(false);
  }, [pathname]);

  return <AnimatePresence>{open ? <MenuPanel key="menu" onClose={close} /> : null}</AnimatePresence>;
}
