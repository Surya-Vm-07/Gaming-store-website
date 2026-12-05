"use client";

import { useState, type JSX } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, ShoppingBag, Volume2, VolumeX } from "lucide-react";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { NAV_LINKS } from "@/data/nav";
import { useHydrated } from "@/hooks/useHydrated";
import { useSound } from "@/hooks/useSound";
import { unlockAudio, playSound } from "@/lib/audio";
import { cn } from "@/lib/cn";
import { spring } from "@/lib/motion";
import { useCartCount } from "@/store/useCartStore";
import { useUiStore } from "@/store/useUiStore";

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function AudioToggle(): JSX.Element {
  const enabled = useUiStore((s) => s.audioEnabled);
  const toggle = useUiStore((s) => s.toggleAudio);
  const hydrated = useHydrated();
  const on = hydrated && enabled;
  return (
    <button
      type="button"
      onClick={() => {
        unlockAudio();
        toggle();
        if (!on) playSound("select");
      }}
      aria-pressed={on}
      aria-label={on ? "Mute interface sounds" : "Turn on interface sounds"}
      data-cursor="snap"
      className={cn(
        "grid size-10 place-items-center rounded-full border transition-colors",
        on ? "border-volt/60 text-volt" : "border-line text-mute hover:text-ink",
      )}
    >
      {on ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
    </button>
  );
}

function CartButton(): JSX.Element {
  const count = useCartCount();
  const hydrated = useHydrated();
  const openCart = useUiStore((s) => s.openCart);
  const shown = hydrated ? count : 0;
  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={`Open cart, ${shown} ${shown === 1 ? "item" : "items"}`}
      data-cursor="snap"
      className="relative grid size-10 place-items-center rounded-full border border-line text-ink transition-colors hover:border-volt/60 hover:text-volt"
    >
      <ShoppingBag className="size-4" />
      <AnimatePresence>
        {shown > 0 ? (
          <motion.span
            key={shown}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: "spring", stiffness: 600, damping: 18 }}
            className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-volt px-1 font-mono text-[10px] font-bold text-void"
            aria-hidden="true"
          >
            {shown}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}

/** Transparent at the top, glass after 24px; hides on scroll down and returns on scroll up. */
export function Navbar(): JSX.Element {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const menuOpen = useUiStore((s) => s.menuOpen);
  const setMenu = useUiStore((s) => s.setMenu);
  const play = useSound();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 160 && y > prev && !menuOpen);
  });

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        initial={false}
        animate={{ y: hidden ? "-110%" : "0%" }}
        transition={spring.soft}
      >
        <div
          className={cn(
            "border-b transition-[background-color,border-color,backdrop-filter] duration-300",
            scrolled ? "glass border-x-0 border-t-0 bg-void/70" : "border-transparent",
          )}
        >
          <nav className="container-x flex h-16 items-center justify-between gap-4 md:h-[72px]" aria-label="Primary">
            <Link href="/" aria-label="NEXUS ARENA home" className="rounded-md" data-cursor="link">
              <Logo />
            </Link>

            <ul className="hidden items-center gap-1 lg:flex">
              {NAV_LINKS.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onPointerEnter={() => play("tick")}
                      className={cn(
                        "relative block px-4 py-2 text-sm font-medium transition-colors",
                        active ? "text-ink" : "text-mute hover:text-ink",
                      )}
                    >
                      {link.label}
                      {active ? (
                        <motion.span
                          layoutId="nav-underline"
                          className="absolute inset-x-4 -bottom-0.5 h-px bg-volt shadow-volt"
                          transition={spring.snappy}
                        />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2">
              <AudioToggle />
              <CartButton />
              <MagneticButton href="/arena" className="ml-1 hidden h-10 px-5 sm:inline-flex" cursor="link">
                Book a Rig
              </MagneticButton>
              <button
                type="button"
                className="grid size-10 place-items-center rounded-full border border-line text-ink lg:hidden"
                aria-label="Open menu"
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                onClick={() => setMenu(true)}
              >
                <Menu className="size-4" />
              </button>
            </div>
          </nav>
        </div>
      </motion.header>
      <MobileMenu />
    </>
  );
}
