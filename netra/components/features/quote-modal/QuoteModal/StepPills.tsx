"use client";

import { useState } from "react";
import { StepPill, type StepPillState } from "@netra/components/ui/StepPill";
import styles from "./QuoteModal.module.css";

/** Step pills for the modal. Keyed by state, so a pill remounts and animates when its state changes. */
export function StepPills({ steps, active }: { steps: string[]; active: number }) {
  // Previous step; null on first render so nothing animates on open.
  const [shown, setShown] = useState(active);
  const [prev, setPrev] = useState<number | null>(null);
  if (shown !== active) {
    setPrev(shown);
    setShown(active);
  }
  const stateAt = (i: number, at: number): StepPillState => (i < at ? "done" : i === at ? "current" : "upcoming");
  return (
    <ol className={styles.stepRow}>
      {steps.map((label, i) => {
        const state = stateAt(i, active);
        return (
          <li key={`${label}-${state}`} aria-current={state === "current" ? "step" : undefined}>
            <StepPill state={state} label={label} from={prev === null ? undefined : stateAt(i, prev)} />
          </li>
        );
      })}
    </ol>
  );
}
