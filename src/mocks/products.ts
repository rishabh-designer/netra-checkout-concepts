/**
 * The display strings for each insurance product the prototype sells: its
 * full name, short name and the browser-tab metadata, and the product's
 * feature flags (what of BimaNetra it shows; typed as ProductFeatures).
 * Keyed by ProductId (src/lib/products.ts owns the ids, base paths and cases).
 */
export const mockProducts = {
  do: {
    name: "Directors & Officers Insurance",
    short: "D&O",
    metaTitle: "Directors & Officers Insurance | BimaKavach",
    metaDescription: "Protects executives when business decisions lead to lawsuits",
    // Everything BimaNetra brings: the research, the chat, the risk report.
    features: {
      netra: true,
      chat: true,
      riskReport: true,
      scoreIntro: true,
      detailsTabs: true,
      cardMeta: { key: "coverage" },
    },
  },
  wc: {
    name: "Workmen's Compensation Insurance",
    short: "WC",
    metaTitle: "Workmen's Compensation Insurance | BimaKavach",
    metaDescription: "Protects workers when workplace accidents cause injury or death",
    // A product without Netra: no personalisation, research, chat, risk
    // report, score or welcome popup. The quote card's price bar shows the
    // customer's Policy Period in place of the Sum Insured.
    features: {
      netra: false,
      chat: false,
      riskReport: false,
      scoreIntro: false,
      detailsTabs: false,
      cardMeta: { key: "policyPeriod", fallback: "12 Months" },
    },
  },
} as const;
