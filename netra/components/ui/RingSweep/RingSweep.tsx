"use client";

/** Sweeping ring spinner for a running task (static under reduced motion). */

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@netra/lib/utils";
import styles from "./RingSweep.module.css";

export interface RingSweepProps {
  /** Outer diameter in px. */
  size?: number;
  className?: string;
  /** false = static ring (queued/pending). */
  spin?: boolean;
  /** Grey ring with no purple accent, for a task not started yet. */
  muted?: boolean;
}

export function RingSweep({ size = 14, className, spin = true, muted = false }: RingSweepProps) {
  const reduced = useReducedMotion();
  const sweeping = spin && !reduced;
  return (
    <motion.span
      className={cn(styles.ring, muted && styles.ringMuted, className)}
      style={{ width: size, height: size }}
      // Only the spinning ring announces "Working"; a static ring's meaning comes from the row's text.
      role={sweeping ? "status" : undefined}
      aria-label={sweeping ? "Working" : undefined}
      aria-hidden={sweeping ? undefined : true}
      animate={sweeping ? { rotate: 360 } : undefined}
      transition={sweeping ? { duration: 1, repeat: Infinity, ease: "linear" } : undefined}
    />
  );
}
