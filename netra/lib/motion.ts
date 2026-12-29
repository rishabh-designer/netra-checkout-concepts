/** Shared easing curves. The CSS versions live in styles/globals.css (--ease-*); keep them in sync. */

/** Strong ease-out (expo): things arriving, sheets rising, chevrons turning. */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Standard ease-in-out: scrims, fades, layout shifts. */
export const EASE_STD = [0.4, 0, 0.2, 1] as const;

/** Soft ease-out: height tweens, counting numbers, page hand-offs. */
export const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

/** Slow start, slow end: the CTA sheen. */
export const EASE_HOLD = [1, 0, 0, 1] as const;

/** Soft in-out (quint) for the quote sheet's engine card. */
export const EASE_ENGINE = [0.83, 0, 0.17, 1] as const;

/** Even in-and-out (After Effects' "easy ease"): the research scan. */
export const EASE_EASY = [0.33, 0, 0.67, 1] as const;
