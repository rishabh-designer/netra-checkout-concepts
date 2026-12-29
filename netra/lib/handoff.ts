import { EASE_SMOOTH } from "@netra/lib/motion";

/**
 * Shared timing (seconds from the new step's mount) for step changes, so the title,
 * stepper and progress bar animate together.
 */
export const HANDOFF = {
  ease: EASE_SMOOTH,
  begin: 0.1,
  land: 0.3,
  /** Title letters: per-letter stagger and duration. */
  letterStagger: 0.05,
  letterExit: 0.4,
  letterEnter: 0.75,
  /** Stepper pill + glyph + label durations. */
  pill: 0.6,
  label: 0.75,
  /** Progress bar fill / count. */
  bar: 1.2,
  time: 0.55,
};
