"use client";

import { useReducedMotion } from "framer-motion";
import { EDGE, hexagon } from "./medalShape";
import { MedalFace } from "./MedalFace";
import styles from "./RiskScore.module.css";

const BODY = hexagon(94, 13);
/** The back face sits just behind the last edge layer. */
const BACK_Z = EDGE[EDGE.length - 1].z - 0.6;

export interface MedalBadgeProps {
  /** e.g. "Excellent", or "Excellent*" when provisional. */
  score: string;
  /** Shown under the score, e.g. "Business Health". */
  label: string;
  /** Spin on a loop (used in the popup); otherwise it stays still. */
  loop?: boolean;
}

/** Gold hexagon medal for a scored business. Stacked layers give it a visible edge when it turns. */
export function MedalBadge({ score, label, loop = false }: MedalBadgeProps) {
  const still = useReducedMotion();
  return (
    <div className={styles.medalBody} data-loop={loop && !still ? "" : undefined} aria-hidden>
      {EDGE.map((e) => (
        <svg key={e.z} viewBox="0 0 200 200" className={styles.medalEdge} style={{ transform: `translateZ(${e.z}px)` }}>
          <path d={BODY} style={{ fill: `var(--color-medal${e.tone})` }} />
        </svg>
      ))}
      <MedalFace score={score} label={label} />
      <MedalFace score={score} label={label} style={{ transform: `translateZ(${BACK_Z}px) rotateY(180deg)` }} />
    </div>
  );
}
