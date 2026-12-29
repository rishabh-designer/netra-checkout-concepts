"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@netra/lib/utils";
import { HANDOFF } from "@netra/lib/handoff";
import styles from "./StepPill.module.css";

export type StepPillState = "done" | "current" | "upcoming";

export interface StepPillProps {
  state: StepPillState;
  label: string;
  /** Previous state (undefined on first render); if it changed, the pill animates to its new look. */
  from?: StepPillState;
  tip?: string;
  /** Smaller pill for phones, so four steps fit in one row. */
  compact?: boolean;
  className?: string;
}

const EASE = HANDOFF.ease as unknown as [number, number, number, number];
const POP = [0.34, 1.4, 0.64, 1] as const;

function Glyph({ state }: { state: StepPillState }) {
  if (state === "done") {
    return (
      <span className={styles.ring}>
        <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M0 5a5 5 0 1 1 10 0A5 5 0 0 1 0 5Zm7.4-1.24a.34.34 0 0 0-.48-.48L4.2 6 3.08 4.87a.34.34 0 1 0-.48.48l1.36 1.37c.13.13.35.13.48 0L7.4 3.76Z"
            fill="var(--color-success)"
          />
        </svg>
      </span>
    );
  }
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden className={styles.dot} data-state={state}>
      <rect x="0.27" y="0.27" width="11.47" height="11.47" rx="5.73" fill="none" strokeWidth="0.53" />
      <circle cx="6" cy="6" r="5" />
    </svg>
  );
}

/** One step of a stepper, used by the checkout stepper and the quote form's step pills. */
export function StepPill({ state, label, from, tip, compact, className }: StepPillProps) {
  const reduced = useReducedMotion();
  const changed = !reduced && from !== undefined && from !== state;
  const justDone = changed && state === "done";
  const justCurrent = changed && state === "current";
  const delay = justCurrent ? HANDOFF.land : HANDOFF.begin;
  return (
    <motion.span
      className={cn(styles.pill, className)}
      data-state={state}
      data-compact={compact || undefined}
      data-tooltip={tip}
      initial={justDone ? { scale: 0.9 } : justCurrent ? { scale: 0.85, opacity: 0.6 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "tween", duration: HANDOFF.pill, ease: POP, delay }}
    >
      <motion.span
        className={styles.glyph}
        initial={justDone || justCurrent ? { scale: 0, rotate: justDone ? -90 : 0 } : false}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "tween", duration: HANDOFF.pill, ease: POP, delay: delay + 0.08 }}
      >
        <Glyph state={state} />
      </motion.span>
      <motion.span
        className={styles.label}
        initial={justCurrent ? { opacity: 0.4 } : false}
        animate={{ opacity: 1 }}
        transition={{ type: "tween", duration: HANDOFF.label, ease: EASE, delay: HANDOFF.land + 0.1 }}
      >
        {label}
      </motion.span>
    </motion.span>
  );
}
