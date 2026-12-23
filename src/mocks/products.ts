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
      instantQuotes: true,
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
      instantQuotes: true,
      detailsTabs: false,
      cardMeta: { key: "policyPeriod", fallback: "12 Months" },
    },
  },
  fire: {
    name: "Fire Insurance",
    short: "Fire",
    metaTitle: "Fire Insurance | BimaKavach",
    metaDescription: "Protects your building, contents and stock against fire damage",
    // Without Netra, as Workmen's Compensation. The card's Sum Insured is
    // the total of the three values the customer entered.
    features: {
      netra: false,
      chat: false,
      riskReport: false,
      scoreIntro: false,
      instantQuotes: true,
      detailsTabs: false,
      cardMeta: { key: "sumInsured", fallback: "₹30,00,000", sum: ["buildingValue", "contentValue", "stockValue"] },
    },
  },
  car: {
    name: "Contractor's All Risk Insurance",
    short: "CAR",
    metaTitle: "Contractor's All Risk Insurance | BimaKavach",
    metaDescription: "Protects contractors when construction projects cause damage or injury",
    // Engineering: without Netra, and no instant quotes (an expert sends them).
    features: {
      netra: false,
      chat: false,
      riskReport: false,
      scoreIntro: false,
      instantQuotes: false,
      detailsTabs: false,
      cardMeta: { key: "projectValue", fallback: "₹1,00,00,000" },
    },
  },
  ear: {
    name: "Erection All Risk Insurance",
    short: "EAR",
    metaTitle: "Erection All Risk Insurance | BimaKavach",
    metaDescription: "Protects contractors when equipment setup causes damage or injury",
    // Engineering: without Netra, and no instant quotes (an expert sends them).
    features: {
      netra: false,
      chat: false,
      riskReport: false,
      scoreIntro: false,
      instantQuotes: false,
      detailsTabs: false,
      cardMeta: { key: "projectValue", fallback: "₹1,00,00,000" },
    },
  },
  cpm: {
    name: "Contractor's Plant & Machinery Insurance",
    short: "CPM",
    metaTitle: "Contractor's Plant & Machinery Insurance | BimaKavach",
    metaDescription: "Protects contractors when construction equipment gets damaged",
    // Engineering: without Netra, and no instant quotes (an expert sends them).
    features: {
      netra: false,
      chat: false,
      riskReport: false,
      scoreIntro: false,
      instantQuotes: false,
      detailsTabs: false,
      cardMeta: { key: "machineryValue", fallback: "₹1,00,00,000" },
    },
  },
} as const;
