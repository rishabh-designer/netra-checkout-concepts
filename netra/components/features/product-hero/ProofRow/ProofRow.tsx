"use client";

import { Fragment, useRef } from "react";
import { useIsomorphicLayoutEffect } from "@netra/lib/hooks/useIsomorphicLayoutEffect";
import type { TrustStat } from "@netra/types/productPage";
import { IkkatMark } from "@netra/components/ui/IkkatMark";
import styles from "./ProofRow.module.css";

export interface ProofRowProps {
  stats: TrustStat[];
  /** center: equal centred columns. start: packed from the left. */
  align?: "center" | "start";
  /** Colour of the divider marks between stats. */
  markColor?: string;
}

/** Row of trust stats. If any label wraps, all labels wrap so the row stays even. */
export function ProofRow({ stats, align = "center", markColor = "var(--color-brand-secondary-deep)" }: ProofRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  // On each resize, check if any label wraps; if so, mark the row and force the one-line labels to wrap too.
  useIsomorphicLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const sync = () => {
      const labels = [...row.querySelectorAll<HTMLElement>(`.${styles.statLabel}`)];
      delete row.dataset.twoLine;
      labels.forEach((l) => delete l.dataset.single);
      const lines = labels.map((l) => Math.round(l.getBoundingClientRect().height / parseFloat(getComputedStyle(l).lineHeight)));
      if (!lines.some((n) => n > 1)) return;
      row.dataset.twoLine = "";
      labels.forEach((l, i) => {
        if (lines[i] === 1) l.dataset.single = "";
      });
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(row);
    return () => ro.disconnect();
  }, [stats]);

  return (
    <div ref={rowRef} className={styles.proof} data-align={align}>
      {stats.map((stat, i) => (
        <Fragment key={stat.label}>
          {i > 0 && <IkkatMark pattern={3} width={12} color={markColor} />}
          <span className={styles.stat}>
            <strong className={styles.statValue}>{stat.value}</strong>
            <span className={styles.statLabel}>{stat.label}</span>
          </span>
        </Fragment>
      ))}
    </div>
  );
}
