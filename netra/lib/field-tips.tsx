"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { FieldTips } from "@netra/types/fieldTips";

const FieldTipsContext = createContext<FieldTips>({});

/** Shares each form field's info tooltip (phone, PAN…) across the app. Mounted once in the root layout. */
export function FieldTipsProvider({ tips, children }: { tips: FieldTips; children: ReactNode }) {
  return <FieldTipsContext.Provider value={tips}>{children}</FieldTipsContext.Provider>;
}

/** The info tooltip for a field key, if there is one. */
export function useFieldTip(key: string) {
  return useContext(FieldTipsContext)[key];
}
