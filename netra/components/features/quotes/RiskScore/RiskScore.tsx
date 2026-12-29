"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "@netra/lib/motion";
import styles from "./RiskScore.module.css";
import { MedalBadge } from "./MedalBadge";
import { netraImage } from "@netra/lib/images";

/* Ring positions in a 210px frame; `bleed` is how far (%) each SVG's glow extends past its box. */
const RINGS = [
  { src: netraImage("figma/score/ring-1.svg"), left: 0.22, top: 9.08, w: 209.553, h: 191.838, bleed: [8.71, 7.97] },
  { src: netraImage("figma/score/ring-2.svg"), left: 14.59, top: 21.88, w: 180.806, h: 166.253, bleed: [10.05, 9.24] },
  { src: netraImage("figma/score/ring-3.svg"), left: 27.46, top: 33.33, w: 155.072, h: 143.35, bleed: [11.65, 10.77] },
];

/** On-screen size of the rings' frame; also the medal's default size. */
const RINGS_PX = 149.16;

export interface RiskScoreBadgeProps {
  /** e.g. "Excellent", "Excellent*" (provisional) or "N/A". */
  score: string;
  label: string;
  /** Tooltip text for the info icon. */
  info: string;
  /** Not scored: greys out the rings and pill. */
  muted?: boolean;
  /** Skip the entrance animation (e.g. after a reload). */
  still?: boolean;
  /** Show the gold medal (scored business) instead of the rings. */
  medal?: boolean;
  /** Max medal size in px; it shrinks to fit its column. */
  medalPx?: number;
  /** Spin the medal on a loop. */
  medalLoop?: boolean;
}

/** Score tab badge: a gold medal for a scored business, otherwise rings with the score in a pill. */
export function RiskScoreBadge({ score, label, info, muted = false, still = false, medal = false, medalPx: medalMax = RINGS_PX, medalLoop = false }: RiskScoreBadgeProps) {
  const reduced = useReducedMotion();
  const quiet = reduced || still;
  const root = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(medalMax);
  useEffect(() => {
    const column = root.current?.parentElement;
    if (!column || !medal) return;
    // A hidden tab measures 0 wide: keep the last size so the medal
    // doesn't shrink and regrow on every tab switch.
    const ro = new ResizeObserver(([e]) => {
      if (e.contentRect.width > 0) setRoom(e.contentRect.width);
    });
    ro.observe(column);
    return () => ro.disconnect();
  }, [medal]);
  const medalPx = Math.min(medalMax, room);

  if (medal) {
    return (
      <div ref={root} className={styles.badge}>
        <div className={styles.art} data-medal="" style={{ width: medalPx, height: medalPx }}>
          <MedalBadge score={score} label={label} loop={medalLoop} />
        </div>
      </div>
    );
  }
  return (
    <div ref={root} className={styles.badge} data-muted={muted || undefined}>
      <div className={styles.art}>
        <div className={styles.frame}>
          {RINGS.map((r, i) => (
            <motion.span
              key={r.src}
              className={styles.ring}
              style={{ left: r.left, top: r.top, width: r.w, height: r.h }}
              initial={quiet ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.1 + i * 0.12 }}
            >
              <img src={r.src} alt="" style={{ top: `-${r.bleed[0]}%`, left: `-${r.bleed[1]}%`, width: `${100 + 2 * r.bleed[1]}%`, height: `${100 + 2 * r.bleed[0]}%` }} />
            </motion.span>
          ))}
          <motion.span
            className={styles.diamond}
            initial={quiet ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.4 }}
          >
            <img src={netraImage("figma/score/diamond.svg")} alt="" />
          </motion.span>
          <motion.span
            className={styles.pill}
            initial={quiet ? false : { opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={quiet ? undefined : { type: "spring", stiffness: 260, damping: 18, delay: 0.55 }}
          >
            {/* A trailing "*" marks a provisional score; shown small and raised. */}
            {score.endsWith("*") ? (
              <>
                {score.slice(0, -1)}
                <span className={styles.note}>*</span>
              </>
            ) : (
              score
            )}
          </motion.span>
        </div>
      </div>
      <p className={styles.caption}>
        <span>{label}</span>
        <button type="button" className={styles.info} aria-label={info} data-tooltip={info} data-tooltip-wrap="">
          <svg viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden>
            <circle cx="6" cy="6" r="5.35" stroke="currentColor" strokeWidth="1.1" />
            <circle cx="6" cy="3.7" r="0.7" fill="currentColor" />
            <path d="M6 5.6v3" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
        </button>
      </p>
    </div>
  );
}

/** Green tick icon; `muted` greys it out. */
export function Tick({ muted = false, size = 12, className }: { muted?: boolean; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} aria-hidden className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill={muted ? "var(--color-label-tertiary)" : "var(--color-success)"}
        d="M0 6a6 6 0 1 1 12 0A6 6 0 0 1 0 6Zm8.88-1.48a.41.41 0 0 0-.58-.58L5.05 7.19 3.7 5.85a.41.41 0 0 0-.58.58l1.64 1.63c.16.16.42.16.58 0l3.54-3.54Z"
      />
    </svg>
  );
}

/** Red cross icon; `muted` greys it out. */
export function Cross({ muted = false, size = 12, className }: { muted?: boolean; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} aria-hidden className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill={muted ? "var(--color-label-tertiary)" : "var(--color-error)"}
        d="M0 6a6 6 0 1 1 12 0A6 6 0 0 1 0 6Zm4.38-2.2a.41.41 0 0 0-.58.58L5.42 6 3.8 7.62a.41.41 0 0 0 .58.58L6 6.58l1.62 1.62a.41.41 0 0 0 .58-.58L6.58 6 8.2 4.38a.41.41 0 0 0-.58-.58L6 5.42 4.38 3.8Z"
      />
    </svg>
  );
}

export interface ScoreListProps {
  title: string;
  /** Empty groups are skipped. */
  groups: { heading: string; tone: "covered" | "excluded"; items: string[] }[];
  /** Entrance delay in seconds. */
  delay?: number;
  still?: boolean;
}

/** Lists of covered (ticked) and excluded (crossed) items for the Score tab. */
export function ScoreList({ title, groups, delay = 0, still = false }: ScoreListProps) {
  const reduced = useReducedMotion();
  const quiet = reduced || still;
  return (
    <motion.section
      className={styles.list}
      initial={quiet ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT, delay }}
    >
      <h3 className={styles.listTitle}>{title}</h3>
      {groups
        .filter((g) => g.items.length)
        .map((g) => (
          <Fragment key={g.tone}>
            <h4 className={styles.listGroup}>{g.heading}</h4>
            <ul className={styles.items}>
              {g.items.map((label) => (
                <li key={label} className={styles.item}>
                  <span className={styles.mark}>{g.tone === "covered" ? <Tick size={10} /> : <Cross size={10} />}</span>
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </Fragment>
        ))}
    </motion.section>
  );
}
