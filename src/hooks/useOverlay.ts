import { useEffect, useRef, type RefObject } from "react";
import { useUiStore } from "@/store/useUiStore";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Shared overlay contract for Drawer, Modal and MobileMenu: locks scroll, traps focus,
 *  closes on Esc and hands focus back to whatever opened it. */
export function useOverlay(open: boolean, panelRef: RefObject<HTMLElement | null>, onClose: () => void): void {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const { lock, unlock } = useUiStore.getState();
    // SVG openers count too: floor-plan stations are focusable <g> elements.
    const active = document.activeElement;
    const opener = active instanceof HTMLElement || active instanceof SVGElement ? active : null;
    // If the opener is swapped out while open (e.g. Register → confirmation badge), fall back to its scope.
    const scope = opener?.closest<HTMLElement>("[data-focus-scope]") ?? null;
    lock();

    const focusFirst = requestAnimationFrame(() => {
      const panel = panelRef.current;
      const first = panel?.querySelector<HTMLElement>("[data-autofocus]") ?? panel?.querySelector<HTMLElement>(FOCUSABLE);
      (first ?? panel)?.focus({ preventScroll: true });
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !panel.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(focusFirst);
      document.removeEventListener("keydown", onKey);
      unlock();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      else if (scope?.isConnected) (scope.querySelector<HTMLElement>("[data-focus-return]") ?? scope.querySelector<HTMLElement>(FOCUSABLE) ?? scope).focus({ preventScroll: true });
    };
  }, [open, panelRef]);
}
