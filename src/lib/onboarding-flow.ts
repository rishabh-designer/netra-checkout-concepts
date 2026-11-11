"use client";

import { useSyncExternalStore } from "react";

/** Which onboarding the landing runs: "company" (the default, the
 *  original: the legal name first, straight into the onboarding) or "phone"
 *  (the number first, then the start modal: new customers A to C, or an
 *  existing one, D). */
export type OnboardingFlow = "phone" | "company";

const STORAGE_KEY = "bimanetra.onboardingFlow";
const listeners = new Set<() => void>();
let flow: OnboardingFlow | null = null;

function read(): OnboardingFlow {
  if (flow) return flow;
  try {
    flow = window.sessionStorage.getItem(STORAGE_KEY) === "phone" ? "phone" : "company";
  } catch {
    flow = "company";
  }
  return flow;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/**
 * Prototype switch between the two onboardings (the navbar's logo flips
 * it). Kept for the tab's session, so a reload stays on the same one.
 * Usage: const flow = useOnboardingFlow();  toggleOnboardingFlow();
 */
export function useOnboardingFlow(): OnboardingFlow {
  return useSyncExternalStore(subscribe, read, () => "company");
}

export function toggleOnboardingFlow() {
  flow = read() === "phone" ? "company" : "phone";
  try {
    window.sessionStorage.setItem(STORAGE_KEY, flow);
  } catch {
    /* storage unavailable: the switch just won't survive a reload */
  }
  listeners.forEach((fn) => fn());
}
