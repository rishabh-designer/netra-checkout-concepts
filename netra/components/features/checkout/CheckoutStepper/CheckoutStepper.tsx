"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { CheckoutStepId } from "@netra/types/checkout";
import { HANDOFF } from "@netra/lib/handoff";
import { StepPill, type StepPillState } from "@netra/components/ui/StepPill";
import styles from "./CheckoutStepper.module.css";

export interface CheckoutStepperProps<S extends string = CheckoutStepId> {
  steps: S[];
  current: S;
  labels: Record<S, string>;
  ariaLabel: string;
  /** Step the user just left (null on arrival); pills that changed animate from their old state. */
  from?: S | null;
  /** Current step's bar fill, 0–100. */
  barPercent: number;
  hrefFor?: (step: S) => string;
  upcomingTip?: string;
  /** Extra last step after checkout (e.g. Policy Issuance): always upcoming, never linked. */
  final?: { label: string; tip?: string };
}

const stateAt = (i: number, at: number): StepPillState => (i < at ? "done" : i === at ? "current" : "upcoming");
const EASE = HANDOFF.ease as unknown as [number, number, number, number];

/** Checkout progress row: a pill and a progress bar per step. */
export function CheckoutStepper<S extends string = CheckoutStepId>({ steps, current, labels, ariaLabel, from = null, barPercent, hrefFor, upcomingTip, final }: CheckoutStepperProps<S>) {
  const reduced = useReducedMotion();
  const at = steps.indexOf(current);
  const was = from ? steps.indexOf(from) : -1;
  return (
    <ol className={styles.stepper} aria-label={ariaLabel}>
      {steps.map((s, i) => {
        const state = stateAt(i, at);
        const changed = !reduced && stateAt(i, was) !== state;
        const justCurrent = changed && state === "current";
        const fill = state === "done" ? 100 : state === "current" ? barPercent : 0;
        const pill = <StepPill state={state} label={labels[s]} from={stateAt(i, was)} tip={state === "upcoming" ? upcomingTip : undefined} compact />;
        return (
          <li key={s} className={styles.step} aria-current={state === "current" ? "step" : undefined}>
            {state === "done" && hrefFor ? (
              <Link href={hrefFor(s)} className={styles.pillLink}>
                {pill}
              </Link>
            ) : (
              pill
            )}
            <span className={styles.track} aria-hidden>
              <motion.span
                className={styles.fill}
                data-state={state}
                initial={changed || !from ? { width: 0 } : false}
                animate={{ width: `${fill}%` }}
                transition={{ type: "tween", duration: reduced ? 0 : HANDOFF.bar, ease: EASE, delay: justCurrent || !from ? HANDOFF.land : HANDOFF.begin }}
              />
            </span>
          </li>
        );
      })}
      {final && (
        <li className={styles.step}>
          <StepPill state="upcoming" label={final.label} from="upcoming" tip={final.tip} compact />
          <span className={styles.track} aria-hidden />
        </li>
      )}
    </ol>
  );
}
