import type { FeatureItem, QuoteCardData, QuotePolicy, QuotesPageContent, RiskFitByInsurer } from "@/types/quotesPage";

/**
 * The Coverage Match behind the researched liability products (E&O, CGL). Each
 * scored case has six key coverages and five key exclusions; its Gold Quote
 * carries all of them, and each insurer meets some (see lib/risk-fit.ts).
 */

export interface CaseScore {
  coverages: FeatureItem[];
  exclusions: FeatureItem[];
  /** Per insurer: which key lines its quote meets, by position (1-based). */
  met: Record<string, { coverages: number[]; exclusions: number[] }>;
  gold: { insurer: string; logo: string; price: string };
}

const pick = (list: FeatureItem[], at: number[]) => at.map((n) => list[n - 1]);

const fits = (score: CaseScore): RiskFitByInsurer =>
  Object.fromEntries(Object.entries(score.met).map(([insurer, m]) => [insurer, { coverages: pick(score.coverages, m.coverages), exclusions: pick(score.exclusions, m.exclusions) }]));

/** The feed's scoring content for one product, over D&O's Gold Quote card. */
export function netraScore(base: QuotesPageContent, policy: QuotePolicy, a: CaseScore, b: CaseScore) {
  const gold = ({ gold, coverages, exclusions }: CaseScore): QuoteCardData => {
    const own: QuotePolicy = { ...policy, top: coverages.slice(0, 4).map((c) => c.title), coverages: [...coverages, ...policy.coverages], exclusions };
    return { ...base.feed.goldQuoteByCase!.A!, insurer: gold.insurer, logoSrc: `/Insurance.Comp/${gold.logo}.webp`, price: gold.price, sumInsured: "₹25 Lakh", coverages: own.top, policy: own };
  };
  return {
    goldQuote: gold(b),
    goldQuoteByCase: { A: gold(a), B: gold(b) },
    // Both Gold Quotes are priced, so neither has a gate.
    goldGateByCase: {},
    riskFitByCase: { A: fits(a), B: fits(b) },
  };
}
