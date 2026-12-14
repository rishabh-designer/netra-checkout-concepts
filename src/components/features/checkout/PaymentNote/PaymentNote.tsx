"use client";

import { motion, useReducedMotion } from "motion/react";
import type { PaymentStatusContent } from "@/types/checkout";
import { EASE_OUT as EASE } from "@/lib/motion";
import styles from "./PaymentNote.module.css";

export interface PaymentNoteProps {
  note: PaymentStatusContent["note"];
  /** Seconds before the card rises in. */
  delay?: number;
}

/**
 * PaymentNote — in place of the Relationship Manager card while a payment is
 * pending or has failed: a title in the status colour, one line on what's
 * happening, then (over a hairline) what happens next, in brand ink. The
 * colour comes from the page's `--status*` variables (orange or red).
 * Usage: <PaymentNote note={s.pending.note} delay={0.9} />
 */
export function PaymentNote({ note, delay = 0 }: PaymentNoteProps) {
  const reduced = useReducedMotion();
  return (
    <motion.aside
      className={styles.note}
      role="status"
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      <p className={styles.title}>{note.title}</p>
      <p className={styles.body}>{note.body}</p>
      <p className={styles.footer}>{note.footer}</p>
    </motion.aside>
  );
}
