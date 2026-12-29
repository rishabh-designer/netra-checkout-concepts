"use client";

import { Fragment, useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { QuoteCardData, QuotesFeedContent } from "@netra/types/quotesPage";
import styles from "./CompareSheet.module.css";
import { Button } from "@netra/components/ui/Button";
import { EASE_OUT } from "@netra/lib/motion";

export interface CompareSheetProps {
  content: QuotesFeedContent["compareSheet"];
  /** Quotes picked for comparison, in the order they were added. */
  picked: QuoteCardData[];
  onRemove: (quote: QuoteCardData) => void;
  /** Enabled once `content.min` quotes are picked. */
  onCompare?: () => void;
}

/** Compare bar docked to the bottom of the screen while at least one quote is picked. */
export function CompareSheet({ content, picked, onRemove, onCompare }: CompareSheetProps) {
  const reduced = useReducedMotion();
  const ready = picked.length >= content.min;
  const slots = Array.from({ length: content.max }, (_, i) => picked[i]);
  const open = picked.length > 0;

  // Expose the bar's height as --compare-sheet-h so the mobile Details dock can sit above it.
  const sheetRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = sheetRef.current;
    const root = document.documentElement;
    if (!open || !el) return;
    const ro = new ResizeObserver(() => root.style.setProperty("--compare-sheet-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--compare-sheet-h");
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          ref={sheetRef}
          key="compare-sheet"
          className={styles.sheet}
          aria-label={content.title}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
        >
          {!ready && <p className={styles.hint}>{content.minTip}</p>}
          <div className={styles.inner}>
            <ul className={styles.slots}>
              {slots.map((q, i) => (
                <Fragment key={q ? q.id : `open-${i}`}>
                  {i > 0 && <li className={styles.divider} aria-hidden />}
                  {q ? (
                    <li className={styles.slot}>
                      <span className={styles.picked}>
                        {q.logoSrc ? (
                          <img src={q.logoSrc} alt={q.insurer} className={styles.logo} />
                        ) : (
                          <span className={styles.name}>{q.insurer}</span>
                        )}
                      </span>
                      <button
                        type="button"
                        className={styles.remove}
                        aria-label={content.removeLabel.replace("{insurer}", q.insurer)}
                        data-tooltip={content.removeLabel.replace("{insurer}", q.insurer)}
                        onClick={() => onRemove(q)}
                      >
                        <svg viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden>
                          <path d="m3.5 3.5 5 5m0-5-5 5" stroke="var(--color-label-hint)" strokeWidth="1" strokeLinecap="round" />
                        </svg>
                      </button>
                    </li>
                  ) : (
                    <li className={styles.slot}>
                      <span className={styles.open} aria-hidden />
                    </li>
                  )}
                </Fragment>
              ))}
            </ul>
            <span className={styles.ctaDivider} aria-hidden />
            <Button arrow className={styles.cta} disabled={!ready} blockedTip={content.minTip} onClick={ready ? onCompare : undefined}>
              {content.ctaLabel}
            </Button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
