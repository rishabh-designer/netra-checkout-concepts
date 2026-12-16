"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { FieldTips } from "@/types/fieldTips";
import { productFromPath, type ProductId } from "@/lib/products";
import { usePathname } from "next/navigation";

const FieldTipsContext = createContext<FieldTips>({});

/**
 * FieldTipsProvider — the shared info-icon line for each form field, so a
 * field (phone, PAN…) explains itself the same way wherever it appears.
 * Mounted once in the root layout, with every product's tips: the current
 * route's product picks its set.
 * Usage: const tip = useFieldTip(field.key);
 */
export function FieldTipsProvider({ tips, children }: { tips: Record<ProductId, FieldTips>; children: ReactNode }) {
  const product = productFromPath(usePathname());
  return <FieldTipsContext.Provider value={tips[product]}>{children}</FieldTipsContext.Provider>;
}

/** The info tooltip for a field key, if there is one. */
export function useFieldTip(key: string) {
  return useContext(FieldTipsContext)[key];
}
