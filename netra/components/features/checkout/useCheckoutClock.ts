"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "bimanetra.checkoutClock";

interface Clock {
  /** The quote this checkout is for; another quote starts a new clock. */
  quote: string;
  start: number;
  /** Set when Pay is pressed: the clock stops there. */
  stop?: number;
}

function read(quote: string): Clock | null {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null") as Clock | null;
    return saved?.quote === quote ? saved : null;
  } catch {
    return null;
  }
}

function write(clock: Clock) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(clock));
  } catch {
    /* storage unavailable: the clock lives in memory */
  }
}

/** The "Preparing Checkout" clock: runs across steps and reloads until Pay. */
export function useCheckoutClock(quote: string) {
  const [clock, setClock] = useState<Clock>(() => (typeof window === "undefined" ? null : read(quote)) ?? { quote, start: Date.now() });
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (clock.quote !== quote) setClock(read(quote) ?? { quote, start: Date.now() });
  }, [quote, clock.quote]);
  useEffect(() => write(clock), [clock]);

  const running = clock.stop === undefined;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const stop = useCallback(() => setClock((c) => (c.stop !== undefined ? c : { ...c, stop: Date.now() })), []);
  return { seconds: Math.max(0, ((clock.stop ?? now) - clock.start) / 1000), running, stop };
}
