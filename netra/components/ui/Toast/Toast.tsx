"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import styles from "./Toast.module.css";
import { EASE_OUT } from "@netra/lib/motion";

export interface ToastProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  /** ms before auto-dismiss. */
  duration?: number;
  tone?: "warning" | "success";
}

/** Top-right alert that auto-dismisses after `duration`; the timer waits while it's hovered or focused. */
export function Toast({ open, title, description, onClose, duration = 4000, tone = "warning" }: ToastProps) {
  const [held, setHeld] = useState(false);
  // A ref, so a new onClose each render doesn't restart the timer.
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open || held) return;
    const id = window.setTimeout(() => close.current(), duration);
    return () => window.clearTimeout(id);
  }, [open, held, duration]);
  useEffect(() => {
    if (!open) setHeld(false);
  }, [open]);

  return (
    <div className={styles.viewport} aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {open && (
          <motion.div
            className={styles.toast}
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
            initial={{ opacity: 0, x: 24, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.98 }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
          >
            <span className={styles.icon} aria-hidden>
              {tone === "success" ? (
                <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
                  <circle cx="10" cy="10" r="7.75" stroke="var(--color-success)" strokeWidth="1.5" />
                  <path d="m6.8 10.2 2.2 2.2 4.2-4.6" stroke="var(--color-success)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
                <path
                  d="M10 2.2 1.6 16.5h16.8L10 2.2Z"
                  stroke="var(--color-brand-secondary)"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M10 8v3.6" stroke="var(--color-brand-secondary)" strokeWidth="1.6" strokeLinecap="round" />
                <circle cx="10" cy="13.9" r="0.9" fill="var(--color-brand-secondary)" />
              </svg>
              )}
            </span>
            <div className={styles.body}>
              <p className={styles.title}>{title}</p>
              {description && <p className={styles.desc}>{description}</p>}
            </div>
            <button type="button" className={styles.close} onClick={onClose} aria-label="Dismiss" data-tooltip="Dismiss">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
                <path
                  d="m4.5 4.5 7 7m0-7-7 7"
                  stroke="var(--color-label-tertiary)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
