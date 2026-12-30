/**
 * The design's first-fold words for each product, by route: the line under the headline and the cover chips.
 * Prices, stats, insurer logos and the Immediate Purchase tag stay the site's.
 * Every chip is backed by that product's own page; a cover the page doesn't mention, or excludes, is left out.
 * A route without an entry (Cyber) shows the site's description and its page's cover points.
 */
export interface HeroCopy {
  subtitle: string;
  chips: string[];
}

const PROFESSIONAL_INDEMNITY: HeroCopy = {
  subtitle: "Protects professionals if their work causes loss or damage to clients",
  chips: [
    "Covers professional negligence",
    "Covers legal & defence costs",
    "Covers breach of confidentiality",
    "Covers defamation claims",
    "Covers loss of client documents",
  ],
};

export const HERO_COPY: Record<string, HeroCopy> = {
  "professional-indemnity-insurance": PROFESSIONAL_INDEMNITY,
  "errors-and-omissions-insurance": PROFESSIONAL_INDEMNITY,
  "general-liability-insurance": {
    subtitle: "Protects businesses when operations cause third-party injury or damage",
    chips: [
      "Covers third-party injury",
      "Covers damage to others' property",
      "Covers legal & defence costs",
      "Covers medical costs",
      "Covers personal & advertising injury",
      "Covers compensation to third parties",
    ],
  },
  "product-liability-insurance": {
    subtitle: "Protects businesses when products cause third-party injury or damage",
    chips: [
      "Covers bodily injury claims",
      "Covers property damage claims",
      "Covers legal defence costs",
      "Covers court settlements",
      "Covers medical expenses",
      "Covers defective product claims",
    ],
  },
  "commercial-crime-insurance": {
    subtitle: "Protects businesses when theft or fraud causes financial losses",
    chips: [
      "Covers employee theft",
      "Covers forgery",
      "Covers computer fraud",
      "Covers funds transfer fraud",
      "Covers theft of money and goods",
      "Covers investigation costs",
    ],
  },
  "workmens-compensation-insurance": {
    subtitle: "Protects workers when workplace accidents cause injury or death",
    chips: [
      "Covers medical costs for injured workers",
      "Covers compensation for injury & disability",
      "Covers death benefits for families",
      "Covers occupational diseases",
      "Covers legal costs of worker claims",
      "Covers wages lost during recovery",
    ],
  },
  "fire-and-burglary-insurance": {
    subtitle: "Protects your building, contents and stock against fire damage",
    chips: [
      "Covers fire and lightning damage",
      "Covers explosion and implosion",
      "Covers storms and floods",
      "Covers riots and malicious damage",
      "Covers your stock and machinery",
      "Covers earthquake damage",
    ],
  },
  "fire-loss-of-profit-insurance-policy": {
    subtitle: "Protects business income when fire damages business",
    chips: [
      "Covers loss of gross profit",
      "Covers standing charges",
      "Covers salaries and rent",
      "Covers loan interest",
      "Covers extra working costs",
      "Covers fire and allied perils",
    ],
  },
  "machinery-breakdown-insurance": {
    subtitle: "Protects businesses when machines break down from internal or electrical issues",
    // Left out: operator error, faulty design and material (not on the page).
    chips: ["Covers electrical breakdown", "Covers mechanical breakdown", "Covers short circuits", "Covers repair and replacement"],
  },
  "machinery-loss-of-profit-insurance": {
    subtitle: "Protects business income when machinery breaks down",
    chips: [
      "Covers loss of gross profit",
      "Covers standing charges",
      "Covers salaries and rent",
      "Covers loan interest",
      "Covers extra working costs",
      "Covers machinery breakdown",
    ],
  },
  "office-package-insurance": {
    subtitle: "Protects offices from multiple risks under a single policy",
    // Left out: money in transit (the page covers money, but doesn't mention transit).
    chips: [
      "Covers fire and allied perils",
      "Covers burglary and theft",
      "Covers electronic equipment",
      "Covers public liability",
      "Covers glass breakage",
    ],
  },
  "contractor-all-risk-policy": {
    subtitle: "Protects contractors when construction projects cause damage or injury",
    // The page covers fire but doesn't mention lightning; the same for the next two.
    chips: [
      "Covers damage to the works",
      "Covers fire damage",
      "Covers storms and floods",
      "Covers theft from site",
      "Covers third party injury",
      "Covers surrounding property",
    ],
  },
  "erection-all-risk-insurance": {
    subtitle: "Protects contractors when equipment setup causes damage or injury",
    chips: [
      "Covers damage during erection",
      "Covers testing and commissioning",
      "Covers fire damage",
      "Covers storms and floods",
      "Covers third party injury",
      "Covers theft from site",
    ],
  },
  "contractor-plant-and-machinery-insurance": {
    subtitle: "Protects contractors when construction equipment gets damaged",
    // Left out: riots (the page excludes them).
    chips: [
      "Covers accidental damage",
      "Covers fire damage",
      "Covers overturning",
      "Covers theft and burglary",
      "Covers storms and floods",
    ],
  },
  "marine-insurance": {
    subtitle: "Protects your business cargo in transit against loss, damage and theft",
    chips: [
      "Covers road and rail transit",
      "Covers sea and air transit",
      "Covers damage to cargo",
      "Covers theft and pilferage",
      "Covers loading and unloading",
      "Covers fire and natural perils",
    ],
  },
};
