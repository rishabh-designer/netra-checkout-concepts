"use client";

import { useSyncExternalStore } from "react";

/** Which onboarding the landing runs:
 *  - "lead" (the default): the name and number first, then the company
 *    popup, then straight into Business (no Profile step); the number is
 *    verified on the quotes page;
 *  - "company": the legal name first, straight into the onboarding;
 *  - "phone": the number first, then the start modal (new customers A to C,
 *    or an existing one, D). */
export type OnboardingFlow = "lead" | "company" | "phone";

const FLOWS: OnboardingFlow[] = ["lead", "company", "phone"];

const STORAGE_KEY = "bimanetra.onboardingFlow";
const listeners = new Set<() => void>();
let flow: OnboardingFlow | null = null;

function read(): OnboardingFlow {
  if (flow) return flow;
  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY) as OnboardingFlow | null;
    flow = saved && FLOWS.includes(saved) ? saved : "lead";
  } catch {
    flow = "lead";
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
 * Prototype switch between the three onboardings (the navbar's logo steps
 * through them: lead, company, phone, then lead again). Kept for the tab's
 * session, so a reload stays on the same one.
 * Usage: const flow = useOnboardingFlow();  toggleOnboardingFlow();
 */
export function useOnboardingFlow(): OnboardingFlow {
  return useSyncExternalStore(subscribe, read, () => "lead");
}

export function toggleOnboardingFlow() {
  flow = FLOWS[(FLOWS.indexOf(read()) + 1) % FLOWS.length];
  try {
    window.sessionStorage.setItem(STORAGE_KEY, flow);
  } catch {
    /* storage unavailable: the switch just won't survive a reload */
  }
  listeners.forEach((fn) => fn());
}
