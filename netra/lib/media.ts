import { useSyncExternalStore } from "react";

/** Max-width breakpoints. Keep in sync with the @media widths in the CSS. */
export const BREAKPOINT = {
  /** Layouts stack into one column. */
  stack: 1100,
  /** Mobile sizes, spacing and type. */
  mobile: 999,
  /** Popups become bottom sheets. */
  sheet: 900,
} as const;

export type Breakpoint = keyof typeof BREAKPOINT;

const query = (bp: Breakpoint) => `(max-width: ${BREAKPOINT[bp]}px)`;

/** One-off check (always false on the server). Useful for lazy initial state. */
export function isAtMost(bp: Breakpoint): boolean {
  return typeof window !== "undefined" && window.matchMedia(query(bp)).matches;
}

// Cache one subscribe function per breakpoint so useSyncExternalStore gets a stable reference.
const subscribers = new Map<Breakpoint, (cb: () => void) => () => void>();
function subscriberFor(bp: Breakpoint) {
  let sub = subscribers.get(bp);
  if (!sub) {
    sub = (cb) => {
      const mq = window.matchMedia(query(bp));
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    };
    subscribers.set(bp, sub);
  }
  return sub;
}

/** True while the viewport is at or below the breakpoint. False on the server and at hydration. */
export function useAtMost(bp: Breakpoint): boolean {
  return useSyncExternalStore(subscriberFor(bp), () => isAtMost(bp), () => false);
}
