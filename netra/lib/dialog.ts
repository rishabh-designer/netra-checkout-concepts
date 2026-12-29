import { useEffect, useRef, type RefObject } from "react";

/**
 * Shared dialog behaviour: focus trap, Esc to close, page scroll lock, and
 * focus returned to the opener on close. With stacked dialogs only the top
 * one handles Tab/Esc, and the page stays locked until the last one closes.
 */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const stack: symbol[] = [];

// Ref-counted so stacked dialogs unlock only once. Pads the scrollbar width
// back so the page doesn't shift sideways.
let locks = 0;
let saved: { overflow: string; paddingRight: string } | null = null;
export function lockScroll() {
  if (locks++ > 0) return;
  const root = document.documentElement;
  const bar = window.innerWidth - root.clientWidth;
  saved = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
  root.style.overflow = "hidden";
  if (bar > 0) root.style.paddingRight = `${bar}px`;
}
export function unlockScroll() {
  if (--locks > 0 || !saved) return;
  const root = document.documentElement;
  root.style.overflow = saved.overflow;
  root.style.paddingRight = saved.paddingRight;
  saved = null;
}

/** Scroll lock alone, for overlays that aren't dialogs. Shares the dialogs' lock count. */
export function usePageScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    lockScroll();
    return unlockScroll;
  }, [active]);
}

export interface DialogOptions {
  open: boolean;
  onClose: () => void;
  panelRef: RefObject<HTMLElement | null>;
  /** Focused on open. Without it the panel (needs tabIndex={-1}) takes focus,
   *  so a phone keyboard doesn't pop up. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Set false for popups that must be answered (e.g. Risk Held). */
  closeOnEscape?: boolean;
}

export function useDialog({ open, onClose, panelRef, initialFocusRef, closeOnEscape = true }: DialogOptions) {
  // Keep the latest onClose in a ref so an inline function doesn't re-run the
  // effect and steal focus on every render.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const id = Symbol("dialog");
    stack.push(id);
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lockScroll();

    // Wait for the panel to mount before focusing.
    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (panel && panel.contains(document.activeElement)) return;
      (initialFocusRef?.current ?? panel)?.focus({ preventScroll: true });
    }, 60);

    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== id) return;
      if (e.key === "Escape") {
        if (closeOnEscape) closeRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      const inside = panel.contains(at);
      if (e.shiftKey && (at === first || at === panel || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (at === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(id), 1);
      unlockScroll();
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open, panelRef, initialFocusRef, closeOnEscape]);
}
