"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuoteFlow } from "@/lib/quote-flow";
import { withCase } from "@/lib/case-route";
import { useProduct } from "@/lib/use-product";

/**
 * LegacyCaseRedirect — an old link without a case (/…/quotes) moves to the
 * saved flow's case (when there's none, the product's new-customer case, or
 * D&O's Case C), keeping the rest of the path.
 * Usage: rendered by the old quotes / checkout routes.
 */
export function LegacyCaseRedirect() {
  const router = useRouter();
  const pathname = usePathname();
  const { result, hydrated } = useQuoteFlow();
  const fallback = useProduct().cases.newCustomer ?? "C";
  useEffect(() => {
    if (hydrated) router.replace(withCase(pathname, result?.caseId ?? fallback));
  }, [hydrated, pathname, result, router, fallback]);
  return null;
}
