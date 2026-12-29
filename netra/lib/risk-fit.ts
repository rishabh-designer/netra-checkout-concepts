import type { QuoteCardData, RiskFit } from "@netra/types/quotesPage";

/**
 * Key lines that count in a quote's favour: a key coverage it has, or a key
 * exclusion its policy doesn't list (`met` on an exclusion means it's listed).
 */
export function linesInFavour(fit: RiskFit): number {
  if (!fit.lines.length) return fit.met;
  return fit.lines.filter((l) => (l.kind === "exclusion" ? !l.met : l.met)).length;
}

/** Share of key lines in a quote's favour, as a % rounded to the nearest 5 (8 of 11 → 75). Undefined if not scored. */
export function coverageMatch(fit: RiskFit | undefined): number | undefined {
  if (!fit || !fit.total) return undefined;
  return Math.round((linesInFavour(fit) / fit.total) * 20) * 5;
}

/** Coverage Match: the API's figure when given, otherwise worked out from the key lines. */
export function quoteMatch(quote: Pick<QuoteCardData, "matchPercent" | "riskFit">): number | undefined {
  return quote.matchPercent ?? coverageMatch(quote.riskFit);
}

/** Titles in the policy tabs that list exclusions (`tabKeys`), plus any in `policy.exclusions`. */
export function exclusionsOf(quote: QuoteCardData, tabKeys: string[] = []): string[] {
  const own = quote.policy?.exclusions.map((e) => e.title) ?? [];
  return [...own, ...tabKeys.flatMap((key) => quote.policy?.tabs?.[key]?.map((item) => item.title) ?? [])];
}
