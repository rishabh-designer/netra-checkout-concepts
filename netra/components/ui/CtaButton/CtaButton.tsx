"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  ChevronRightIcon,
  type ChevronRightIconHandle,
} from "@netra/components/icons/ChevronRightIcon";
import { useOnScreen } from "@netra/lib/hooks/useOnScreen";
import styles from "./CtaButton.module.css";

/** Shared timer for the chevron nudge and the sheen, so they stay in sync. */
const LOOP_MS = 2000;

export interface CtaButtonProps {
  label?: string;
  /** Text appended after the label. */
  meta?: string;
  onClick?: () => void;
}

export function CtaButton({ label = "Continue", meta, onClick }: CtaButtonProps) {
  const chevronRef = useRef<ChevronRightIconHandle>(null);
  const reduced = useReducedMotion();
  // Changing this remounts the sheen, which replays its sweep.
  const [sheenTick, setSheenTick] = useState(0);
  const beatRef = useRef(0);
  // Animate only while the button is on screen.
  const buttonRef = useRef<HTMLButtonElement>(null);
  const onScreen = useOnScreen(buttonRef);

  useEffect(() => {
    if (reduced || !onScreen) return;
    chevronRef.current?.startAnimation();
    const id = window.setInterval(() => {
      chevronRef.current?.startAnimation();
      // Sheen runs every other beat so it can sweep slowly.
      beatRef.current += 1;
      if (beatRef.current % 2 === 0) setSheenTick((t) => t + 1);
    }, LOOP_MS);
    return () => window.clearInterval(id);
  }, [reduced, onScreen]);

  return (
    <button ref={buttonRef} type="button" className={styles.button} onClick={onClick}>
      {!reduced && <span key={sheenTick} className={styles.sheen} aria-hidden />}
      <span className={styles.labelSlot}>
        <span className={styles.label}>
          {label}
          {meta && <>&nbsp;{meta}</>}
        </span>
      </span>
      <ChevronRightIcon
        ref={chevronRef}
        size={16}
        color="var(--color-label-inverse)"
        className={styles.chevron}
      />
    </button>
  );
}
