"use client";

import { useCallback, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import type { NoRecordsBannerContent, UpgradeBannerContent, UpgradedBannerContent } from "@netra/types/quotesPage";
import { DitherWash } from "@netra/components/ui/DitherWash";
import { Sparks } from "@netra/components/ui/Sparks";
import { Toast } from "@netra/components/ui/Toast";
import styles from "./UpgradeBanner.module.css";
import { EASE_OUT as EASE } from "@netra/lib/motion";

export type UpgradeStage = "pending" | "verifying" | "upgraded";

export interface UpgradeBannerProps {
  stage: UpgradeStage;
  content: UpgradeBannerContent;
  upgraded: UpgradedBannerContent;
  /** Verification progress, 0–100. */
  progress: MotionValue<number>;
  company?: ReactNode;
  /** Optional button beside the upgraded title (e.g. View Report, Notify Me). */
  notify?: { label: string; onClick: () => void };
  /** Change this to replay the upgraded banner's entrance animation. */
  replayKey?: number;
  /** Extra content under the upgraded body; the banner then fills its container's height. */
  children?: ReactNode;
}


const enter: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.022, delayChildren: 0.08 } },
};
const char: Variants = {
  hidden: { y: "110%", opacity: 0, rotate: 6 },
  shown: { y: "0%", opacity: 1, rotate: 0, transition: { type: "spring", stiffness: 380, damping: 26 } },
};
const body: Variants = {
  hidden: { opacity: 0, y: 8, filter: "blur(4px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: EASE, delay: 0.45 } },
};

/**
 * Shows the scoring progress, then the business's score.
 */
export function UpgradeBanner({ stage, content, upgraded, progress, company, notify, replayKey, children }: UpgradeBannerProps) {
  const reduced = useReducedMotion();
  // Already upgraded on load (reload, Edit Details save): skip the effects.
  const [arrivedUpgraded] = useState(stage === "upgraded");
  const still = arrivedUpgraded && !replayKey;
  const label = useTransform(progress, (v) => `${Math.round(v)}%`);
  const width = useTransform(progress, (v) => `${v}%`);
  const [step, setStep] = useState(-1);
  const [full, setFull] = useState(false);
  const [notified, setNotified] = useState(false);
  const closeNotified = useCallback(() => setNotified(false), []);

  // Step the time-left text as progress passes each threshold.
  useMotionValueEvent(progress, "change", (v) => {
    const start = content.percent;
    const n = content.timeSteps.length;
    const i = Math.min(n - 1, Math.floor(((v - start) / (100 - start)) * n));
    setStep(v <= start ? -1 : i);
    setFull(v >= 99.5);
  });

  const verifying = stage === "verifying";

  return (
    <>
    <AnimatePresence mode="wait" initial={false}>
      {stage === "upgraded" ? (
        <motion.div
          key={`upgraded-${replayKey ?? 0}`}
          className={styles.upgradedBanner}
          data-fill={children ? true : undefined}
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {!still && <DitherWash delay={0.15} duration={1.6} />}
          {!reduced && !still && <Sparks count={12} distance={[50, 120]} delay={0.1} />}
          {company && (
            <div className={styles.company}>
              {company}
            </div>
          )}
          <div className={styles.titleRow}>
            <motion.p className={styles.upgradedTitle} data-wrap={notify ? true : undefined} variants={enter} initial="hidden" animate="shown" aria-label={upgraded.title}>
              {/* Group letters by word so a long title wraps between words. */}
              {upgraded.title.split(" ").map((word, w) => (
                <span key={w} className={styles.word}>
                  {Array.from(word).map((c, i) => (
                    <span key={i} className={styles.charMask} aria-hidden>
                      <motion.span className={styles.char} variants={reduced ? undefined : char}>
                        {c}
                      </motion.span>
                    </span>
                  ))}
                </span>
              ))}
            </motion.p>
            {notify && (
              <motion.div className={styles.titleCta} variants={reduced ? undefined : body} initial="hidden" animate="shown">
                <button
                  type="button"
                  className={`${styles.cta} ${styles.ctaNeutral}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    notify.onClick();
                  }}
                >
                  {notify.label}
                </button>
              </motion.div>
            )}
          </div>
          <motion.p className={styles.upgradedBody} variants={reduced ? undefined : body} initial="hidden" animate="shown">
            {upgraded.body}
          </motion.p>
          {children && (
            // Stop clicks here from triggering the hidden reset.
            <div className={styles.extra} onClick={(e) => e.stopPropagation()}>
              {children}
            </div>
          )}
        </motion.div>
      ) : (
        <motion.div
          key="progress"
          className={styles.banner}
          data-verifying={verifying || undefined}
          initial={false}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(6px)", transition: { duration: 0.3, ease: EASE } }}
        >
          {company && <div className={styles.company}>{company}</div>}
          <p className={styles.title}>{content.title}</p>
          <p className={styles.body}>{content.body}</p>
          <div className={styles.meterRow}>
            <span className={styles.percent} aria-hidden>
              <motion.span>{label}</motion.span>
            </span>
            <div className={styles.track} data-full={full || undefined}>
              <motion.div className={styles.fill} style={{ width }} />
            </div>
          </div>
          <div className={styles.footer}>
            <span className={styles.timeWrap}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={step}
                  className={styles.timeLeft}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {step < 0 ? content.timeLeft : content.timeSteps[step]}
                </motion.span>
              </AnimatePresence>
            </span>
            <button
              type="button"
              className={styles.cta}
              onClick={() => {
                setNotified(false);
                // Reset first so a repeat press shows the alert again.
                requestAnimationFrame(() => setNotified(true));
              }}
            >
              {content.ctaLabel}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    {/* Kept outside the animated banner: its transform would break the toast's fixed position. */}
    <Toast
      open={notified}
      tone="success"
      title={content.notifyToast.title}
      description={content.notifyToast.description}
      onClose={closeNotified}
    />
    </>
  );
}

/** Banner shown when there are no public records to score the business. */
export function NoRecordsBanner({ content, children }: { content: NoRecordsBannerContent; children?: ReactNode }) {
  return (
    <div className={styles.banner} data-fill>
      <div className={styles.titleRow}>
        <p className={styles.title}>{content.title}</p>
        <a href={content.ctaHref} className={`${styles.cta} ${styles.ctaNeutral} ${styles.titleCta}`}>
          {content.ctaLabel}
        </a>
      </div>
      <p className={styles.body}>{content.body}</p>
      {children && <div className={styles.extra}>{children}</div>}
    </div>
  );
}
