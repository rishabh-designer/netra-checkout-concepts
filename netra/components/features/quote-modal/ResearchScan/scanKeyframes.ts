import { EASE_EASY } from "@netra/lib/motion";

export const SWEEP_MS = 600;
export const FLIP_MS = 450;
/** Must match the CSS --page-w, --page-h and --seg-w. */
export const PAGE_W = 168;
export const PAGE_H = 230;
export const SEGS = 4;

/** Page bend: degrees per deg/s of turn speed, capped at BEND_MAX. */
export const BEND_PER = 0.012;
export const BEND_MAX = 10;
export const PAPER_SPRING = { stiffness: 300, damping: 26, mass: 0.6 } as const;

export const FLIP = { duration: FLIP_MS / 1000, ease: EASE_EASY } as const;

/** Keyframe values and their times (0 to 1 of the loop). */
export interface Track {
  values: number[];
  times: number[];
}

/** Builds the scan loop for `n` titles: bar keyframes, flip start times (ms) and the final page angle. */
export function scanKeyframes(n: number) {
  const total = n * SWEEP_MS + (n - 1) * FLIP_MS;
  const values = [0];
  const at = [0];
  const flips: number[] = [];
  for (let i = 0; i < n; i++) {
    const t0 = i * (SWEEP_MS + FLIP_MS);
    const down = i % 2 === 0;
    if (i > 0) {
      values.push(down ? 0 : PAGE_H);
      at.push(t0);
    }
    values.push(down ? PAGE_H : 0);
    at.push(t0 + SWEEP_MS);
    if (i < n - 1) flips.push(t0 + SWEEP_MS);
  }
  const bar: Track = { values, times: at.map((t) => t / total) };
  return { total, flips, end: (n - 1) * 180, bar };
}
