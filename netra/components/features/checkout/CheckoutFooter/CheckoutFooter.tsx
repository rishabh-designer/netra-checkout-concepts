"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AgentProgress } from "@netra/components/ui/AgentProgress";
import { SCRIM } from "@netra/components/ui/SideDrawer";
import { StepConsent, StepCta, type StepConsentData, type StepCtaProps } from "../StepActions";
import styles from "./CheckoutFooter.module.css";
import { Chevron } from "@netra/components/icons/Chevron";
import { IconBox } from "@netra/components/ui/IconButton";
import { EASE_SMOOTH as EASE } from "@netra/lib/motion";

export interface CheckoutFooterProps {
  /** Clock shown in the toggle row. Without it the footer shows only the CTA. */
  preparing?: { label: string; seconds: number; running: boolean };
  labels?: { total: string; show: string; hide: string };
  /** Final price, e.g. "₹8,500". Omit to show only the CTA. */
  price?: string;
  cta: StepCtaProps["cta"];
  /** Checkbox that must be ticked before the CTA is enabled. */
  consent?: StepConsentData;
  /** Purchase summary, shown when the footer is expanded. */
  children?: ReactNode;
}


/** Mobile checkout footer: price and CTA, with a toggle that expands the purchase summary. */
export function CheckoutFooter({ preparing, labels, price, cta, consent, children }: CheckoutFooterProps) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const regionId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
    <AnimatePresence>
      {open && (
        <motion.div
          key="scrim"
          className={styles.scrim}
          aria-hidden
          initial={SCRIM.hidden}
          animate={SCRIM.shown}
          exit={SCRIM.hidden}
          transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
          onClick={() => setOpen(false)}
        />
      )}
    </AnimatePresence>
    <footer className={styles.footer} data-open={open || undefined}>
      {preparing && labels && (
      <>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={regionId}
        aria-label={open ? labels.hide : labels.show}
        onClick={() => setOpen((o) => !o)}
      >
        <AgentProgress
          label={preparing.label}
          elapsedSeconds={preparing.seconds}
          running={preparing.running}
          // The timer keeps running (it stops on Pay) but is hidden, as on web.
          hideTime
          className={styles.preparing}
          labelClassName={styles.preparingLabel}
        />
        <IconBox size="sm" open={open}>
          <Chevron dir="up" size={12} />
        </IconBox>
      </button>
      <hr className={styles.rule} />
      </>
      )}

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="summary"
            id={regionId}
            className={styles.summary}
            // Negative margin cancels the summary's glow padding so spacing stays even.
            initial={{ height: 0, opacity: 0, marginBottom: 0 }}
            animate={{ height: "auto", opacity: 1, marginBottom: -12 }}
            exit={{ height: 0, opacity: 0, marginBottom: 0 }}
            transition={{ duration: reduce ? 0 : 0.36, ease: EASE }}
          >
            <div className={styles.summaryInner}>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {consent && <StepConsent consent={consent} variant="footer" />}

      <div className={styles.actions}>
        {price && labels && (
          <div className={styles.total}>
            <span className={styles.totalLabel}>{labels.total}</span>
            <span className={styles.price}>{price}</span>
          </div>
        )}
        <StepCta cta={cta} className={styles.cta} />
      </div>
    </footer>
    </>
  );
}
