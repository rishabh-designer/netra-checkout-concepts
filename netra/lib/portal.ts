"use client";

import { createContext, useContext } from "react";

/**
 * Mount point for BimaNetra portals (drawers, tooltips, compare view) inside NetraShell, so they
 * get its design tokens rather than the site's body styles. Null until the shell mounts.
 */
export const PortalTargetContext = createContext<HTMLElement | null>(null);

/** The element to createPortal into, or null before mount. */
export function usePortalTarget(): HTMLElement | null {
  return useContext(PortalTargetContext);
}
