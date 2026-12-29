/** Shared price and quote-key helpers, so cards, sorting and checkout agree. */
import type { QuoteCardData } from "@netra/types/quotesPage";

/** ₹ with Indian digit grouping; paise shown only when non-zero ("₹8,475", "₹10,450.50"). */
export function formatInr(n: number): string {
  const paise = Math.round(n * 100) % 100 !== 0;
  return `₹${n.toLocaleString("en-IN", paise ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 })}`;
}

/** Premium in rupees; null if unpriced. Never parsed back from the display string. */
export const premiumOf = (q: Pick<QuoteCardData, "premiumInr">): number | null => q.premiumInr ?? null;

