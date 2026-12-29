"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@netra/lib/utils";
import styles from "./AgentProgress.module.css";

export interface AgentProgressProps {
  /** Verb for the current activity, e.g. "Fetching". */
  label: string;
  /** Controlled elapsed time in seconds; omit to run the internal timer. */
  elapsedSeconds?: number;
  /** Whether the internal timer advances. */
  running?: boolean;
  className?: string;
  /** Replaces the label's own type styles (e.g. to keep a heading's look). */
  labelClassName?: string;
  /** Keep the timer running but out of sight (the glyph and label stay). */
  hideTime?: boolean;
}

// 3×3 glyph cells, lit in reading order (delay per cell, in seconds).
const CELLS = Array.from({ length: 9 }, (_, i) => i * 0.14);
const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

function formatElapsed(total: number) {
  const s = Math.max(0, total);
  const minutes = Math.floor(s / 60);
  const seconds = (s % 60).toFixed(1);
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
}

/** Pulsing activity glyph, a verb and a live timer, for work whose progress can't be measured. */
export function AgentProgress({ label, elapsedSeconds, running = true, className, labelClassName, hideTime = false }: AgentProgressProps) {
  const reduce = useReducedMotion() ?? false;
  const [internal, setInternal] = useState(0);
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    if (elapsedSeconds !== undefined || !running) {
      startedAt.current = null;
      return;
    }
    const since = (startedAt.current ??= performance.now());
    // Out of sight the clock still counts, but nothing re-renders ten times a second.
    if (hideTime) return;
    const tick = () => setInternal((performance.now() - since) / 1000);
    tick();
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [elapsedSeconds, running, hideTime]);

  return (
    <span role="status" aria-label={`${label}, in progress`} className={cn(styles.progress, className)}>
      <span aria-hidden className={styles.glyph}>
        {CELLS.map((delay) => (
          <motion.span
            key={delay}
            className={styles.cell}
            animate={reduce ? { opacity: [0.35, 0.8, 0.35] } : { opacity: [0.28, 1, 0.28], scale: [0.72, 1, 0.72] }}
            transition={{ duration: 1.55, ease: EASE_IN_OUT, repeat: Infinity, delay }}
          />
        ))}
      </span>
      <span className={labelClassName ?? styles.label}>{label}</span>
      <span aria-hidden className={styles.time} hidden={hideTime}>
        {formatElapsed(elapsedSeconds ?? internal)}
      </span>
    </span>
  );
}
