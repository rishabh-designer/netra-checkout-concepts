/** Shared price and quote-key helpers, so cards, sorting and checkout agree. */
import type { QuoteCardData } from "@netra/types/quotesPage";

/** ₹ with Indian digit grouping; paise shown only when non-zero ("₹8,475", "₹10,450.50"). */
export function formatInr(n: number): string {
  const paise = Math.round(n * 100) % 100 !== 0;
  return `₹${n.toLocaleString("en-IN", paise ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 })}`;
}

/** Premium in rupees; null if unpriced. Never parsed back from the display string. */
export const premiumOf = (q: Pick<QuoteCardData, "premiumInr">): number | null => q.premiumInr ?? null;

/**
 * A product's name as the design writes it: "Directors and Officers Insurance" → "Directors & Officers Insurance",
 * "Fire Loss of Profit Insurance Policy" → "Fire Loss of Profit Insurance". For display only: the site's own name
 * (state.currentProduct.name) stays as it is for tracking and APIs.
 */
export function productDisplayName(name: string | null | undefined): string {
  return (name ?? "")
    .trim()
    .replace(/\s+and\s+/gi, " & ")
    .replace(/\bInsurance\s+Policy$/i, "Insurance");
}

/** Fills `{name}` with the first name; without one, a leading "{name}, …" starts with its next word instead. */
export function withFirstName(text: string, fullName?: string | null): string {
  const first = (fullName ?? "").trim().split(/\s+/)[0];
  if (first) return text.replace("{name}", first);
  return text.replace(/\{name\},\s*(.)/, (_, c: string) => c.toUpperCase());
}
