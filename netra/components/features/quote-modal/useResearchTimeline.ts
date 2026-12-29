"use client";

import { useCallback, useEffect, useState } from "react";

export interface ResearchView {
  /** Skip the scan animation (revisit, reduced motion, or nothing to research). */
  instant: boolean;
  /** The scan finished, or the fallback timer fired. */
  done: boolean;
  /** Whether the research found the company's data. */
  assessed?: boolean;
  onStreamDone: () => void;
}

interface Options {
  /** Changes whenever a new step's research should start. */
  runKey: string;
  active: boolean;
  instant: boolean;
  /** Fallback: mark the research done after this long, in case the scan never reports back. */
  fallbackMs: number;
}

/**
 * Tracks when a step's research is done: when the scan calls onStreamDone, at once
 * for instant steps, or after fallbackMs. Keyed by runKey so a new step starts fresh.
 */
export function useResearchTimeline({ runKey, active, instant, fallbackMs }: Options) {
  const [doneKey, setDoneKey] = useState<string | null>(null);

  useEffect(() => {
    if (!active || instant) return;
    const id = window.setTimeout(() => setDoneKey(runKey), fallbackMs);
    return () => window.clearTimeout(id);
  }, [runKey, active, instant, fallbackMs]);

  const onStreamDone = useCallback(() => setDoneKey(runKey), [runKey]);

  return { done: instant || doneKey === runKey, onStreamDone };
}
