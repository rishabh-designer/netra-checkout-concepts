"use client";

import { useEffect, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "@netra/lib/hooks/useIsomorphicLayoutEffect";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import styles from "./CoverageTicker.module.css";
import { EASE_STD as EASE } from "@netra/lib/motion";

export interface CoverageTickerProps {
  /** Items shown in turn (only the first under reduced motion). */
  items: string[];
  iconSrc: string;
  /** Time per item, in ms. */
  interval?: number;
  /** Extra delay (ms) before each swap, to stagger a row of tickers. */
  delay?: number;
  /** Keep a fixed width (the widest item) and cross-fade labels, so a row never reflows. */
  steady?: boolean;
  /** Steady mode: size to the widest of these instead, so several tickers share one width. */
  sizeTo?: string[];
}


/** Coverage chip (same style as the quote card's) whose label cycles through the covered items. Pauses in background tabs. */
export function CoverageTicker({ items, iconSrc, interval = 2200, delay = 0, steady = false, sizeTo }: CoverageTickerProps) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [widths, setWidths] = useState<number[]>([]);
  const sizerRef = useRef<HTMLSpanElement>(null);

  // Measure each item before first paint and again on resize (fonts loading,
  // or the page starting hidden) so the width can animate to exact values. 1px over: a rounded-down width would end in "…".
  useIsomorphicLayoutEffect(() => {
    const sizer = sizerRef.current;
    if (!sizer) return;
    const measure = () => setWidths(Array.from(sizer.children, (n) => (n as HTMLElement).offsetWidth + 1));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sizer);
    return () => ro.disconnect();
  }, [items, sizeTo]);

  useEffect(() => {
    if (reduced || items.length < 2) return;
    let id = 0;
    let lead = 0;
    const start = () => {
      window.clearInterval(id);
      window.clearTimeout(lead);
      if (document.hidden) return;
      // The first swap waits `delay` longer; later ones keep that offset.
      lead = window.setTimeout(() => {
        setIndex((i) => (i + 1) % items.length);
        id = window.setInterval(() => setIndex((i) => (i + 1) % items.length), interval);
      }, interval + delay);
    };
    start();
    document.addEventListener("visibilitychange", start);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(lead);
      document.removeEventListener("visibilitychange", start);
    };
  }, [reduced, items.length, interval, delay]);

  // CSS can't transition from auto, so the first width snaps in and later changes ease.
  const width = steady ? (widths.length ? Math.max(...widths) : undefined) : widths[index];
  const drift = steady ? 3 : 8;

  return (
    <div className={styles.ticker}>
      <img src={iconSrc} alt="" aria-hidden className={styles.check} />
      <span className={styles.window} aria-live="polite" style={width ? { width } : undefined}>
        <AnimatePresence initial={false}>
          <motion.span
            key={index}
            className={styles.label}
            initial={{ y: drift, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -drift, opacity: 0 }}
            transition={{ duration: steady ? 0.7 : 0.35, ease: EASE }}
          >
            {items[index]}
          </motion.span>
        </AnimatePresence>
      </span>

      {/* Hidden sizer used to measure each item. */}
      <span ref={sizerRef} className={styles.sizer} aria-hidden>
        {(steady && sizeTo ? sizeTo : items).map((item) => (
          <span key={item} className={styles.label}>
            {item}
          </span>
        ))}
      </span>
    </div>
  );
}
