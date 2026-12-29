"use client";

import { CoverageTicker } from "../CoverageTicker";
import styles from "./CoverageChips.module.css";

export interface CoverageChipsProps {
  items: string[];
  iconSrc: string;
  /** Number of chips shown at once; the rest rotate through them. */
  visible?: number;
  /** Milliseconds each label shows before changing. */
  interval?: number;
}

/** Delay in ms between one chip changing and the next. */
const STAGGER = 400;

/**
 * A row of rotating coverage chips, all sized to the widest label so the row
 * never reflows. Phones show a single chip that cycles through every item.
 */
export function CoverageChips({ items, iconSrc, visible = 3, interval = 5200 }: CoverageChipsProps) {
  const slots = Array.from({ length: Math.min(visible, items.length) }, (_, i) =>
    items.filter((_, k) => k % visible === i),
  );
  return (
    <>
      <div className={styles.chips}>
        {slots.map((slotItems, i) => (
          <CoverageTicker key={i} items={slotItems} sizeTo={items} iconSrc={iconSrc} interval={interval} delay={i * STAGGER} steady />
        ))}
      </div>
      <div className={styles.single}>
        <CoverageTicker items={items} sizeTo={items} iconSrc={iconSrc} interval={interval} steady />
      </div>
    </>
  );
}
