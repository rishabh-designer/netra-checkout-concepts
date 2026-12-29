/**
 * Key coverages and exclusions for live quotes, and each quote scored against them.
 * Uses the API's own features when present (D&O); otherwise the most common ones across quotes.
 */
import type { QuoteCardData, RiskFit } from "@netra/types/quotesPage";
import { exclusionsOf } from "@netra/lib/risk-fit";

export interface KeyLines {
  coverages: string[];
  exclusions: string[];
}

export const NO_KEY_LINES: KeyLines = { coverages: [], exclusions: [] };

/** Up to `max` names, ranked by how many quotes have them (ties in feed order). */
function mostShared(lists: string[][], max: number): string[] {
  const counts = new Map<string, number>();
  for (const list of lists) for (const name of new Set(list)) counts.set(name, (counts.get(name) ?? 0) + 1);
  // Map keeps first-seen order, and the sort is stable: ties stay in feed order.
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([name]) => name);
}

/** Key coverages and exclusions, up to `max` of each. `exclusionTabs` are the policy tab keys that list exclusions. */
export function keyLinesOf(cards: QuoteCardData[], max: number, exclusionTabs: string[] = []): KeyLines {
  const own = cards.flatMap((card) => card.riskFit?.lines ?? []);
  if (own.length) {
    const titles = (kind: "coverage" | "exclusion") => [...new Set(own.filter((l) => l.kind === kind).map((l) => l.title))].slice(0, max);
    return { coverages: titles("coverage"), exclusions: titles("exclusion") };
  }
  return {
    coverages: mostShared(cards.map((card) => card.policy?.top ?? []), max),
    exclusions: mostShared(cards.map((card) => exclusionsOf(card, exclusionTabs)), max),
  };
}

/**
 * Scores each quote against the key lines: a coverage is met if the quote lists it as a
 * top feature, an exclusion if its policy lists it (which counts against its Coverage Match). Quotes with no data, or already
 * scored by the API, are returned unchanged.
 */
export function withKeyFeatures(cards: QuoteCardData[], keys: KeyLines, exclusionTabs: string[] = []): QuoteCardData[] {
  if (!keys.coverages.length && !keys.exclusions.length) return cards;
  return cards.map((card) => {
    const top = card.policy?.top ?? [];
    const excluded = exclusionsOf(card, exclusionTabs);
    if (card.riskFit || (!top.length && !excluded.length)) return card;
    const lines: RiskFit["lines"] = [
      ...keys.coverages.map((title) => ({ title, kind: "coverage" as const, met: top.includes(title) })),
      ...keys.exclusions.map((title) => ({ title, kind: "exclusion" as const, met: excluded.includes(title) })),
    ];
    return { ...card, riskFit: { met: lines.filter((l) => l.met).length, total: lines.length, lines } };
  });
}
