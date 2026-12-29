/**
 * The onboarding's steps per product, by product route: what the step pills and title say, and
 * which of the product's L1 sections (bk_l1_question.section) each step asks.
 *
 * The questions API has no step names for most products (section_title is set only for D&O),
 * so these are named from the questions each section asks. Sections the classic flow leaves to
 * the quotes page (is_shown_in_quote_page) are asked here too, so they're included.
 * A section not listed here falls into the last step; a product not listed gets DEFAULT_STEPS.
 * Products with no L1 questions (Marine, Office Package, Public Liability, E&O) have no
 * onboarding steps: the company save goes straight to their next page.
 */
export interface ProductStep {
  label: string;
  /** L1 section numbers asked in this step. */
  sections: number[];
}

/** Policy history: the existing-policy and claims questions. */
const LIABILITY_STEPS: ProductStep[] = [
  { label: "Business", sections: [1] },
  { label: "Policy & Claims", sections: [2, 3, 4, 5] },
];

export const PRODUCT_STEPS: Readonly<Record<string, ProductStep[]>> = {
  // Business type, coverage, turnover, nature; then existing policy and claims (the design's words).
  "directors-and-officers-insurance": [
    { label: "Business", sections: [1] },
    { label: "Risk", sections: [2, 3] },
  ],
  "professional-indemnity-insurance": LIABILITY_STEPS,
  // Business; existing policy (the design's words, 23 Dec).
  "product-liability-insurance": [
    { label: "Business", sections: [1] },
    { label: "Policy", sections: [2] },
  ],
  // Business; existing policy; claims (the design's words).
  "commercial-crime-insurance": [
    { label: "Business", sections: [1] },
    { label: "Policy", sections: [2] },
    { label: "Claims", sections: [3] },
  ],
  // Business; then existing CGL policy (4) and product harm cover (6).
  "general-liability-insurance": [
    { label: "Business", sections: [1] },
    { label: "Cover Needs", sections: [4, 6] },
  ],
  // Business; subsidiaries; existing cyber policy and claims.
  "cyber-insurance": [
    { label: "Business", sections: [1] },
    { label: "Subsidiaries", sections: [2] },
    { label: "Policy & Claims", sections: [3, 4] },
  ],
  // Type of business, workers and salaries; medical expenses; policy period.
  "workmens-compensation-insurance": [
    { label: "Workforce", sections: [1] },
    { label: "Medical Cover", sections: [2] },
    { label: "Policy Period", sections: [3] },
  ],
  // Property type and ownership; building, content and stock values; district and pincode; claims (the design's).
  "fire-and-burglary-insurance": [
    { label: "Business", sections: [1] },
    { label: "Cover", sections: [2] },
    { label: "Location", sections: [3] },
    { label: "Claims", sections: [4] },
  ],
  // Risk exposure, category and periods; project value and its covers (the design's words).
  "contractor-all-risk-policy": [
    { label: "Project", sections: [1] },
    { label: "Cover", sections: [2] },
  ],
  "erection-all-risk-insurance": [
    { label: "Project", sections: [1] },
    { label: "Cover", sections: [2] },
  ],
  // City and total sum insured; policy, machinery details and machinery value (the design's words).
  "contractor-plant-and-machinery-insurance": [
    { label: "Location", sections: [1] },
    { label: "Machinery", sections: [2] },
  ],
  // Commodity, voyage and packaging; transport, sum insured and valuation; invoice.
  "single-transit-policy": [
    { label: "Shipment", sections: [1] },
    { label: "Transport & Value", sections: [2] },
    { label: "Invoice", sections: [3] },
  ],
  // Existing fire policy; gross profit, indemnity period, first purchase and fire claims (the design's words).
  "fire-loss-of-profit-insurance-policy": [
    { label: "Policy", sections: [1] },
    { label: "Cover", sections: [2] },
  ],
  // Existing machinery policy; gross profit, indemnity, imported machines and existing MLOP policy.
  "machinery-loss-of-profit-insurance": [
    { label: "Policy", sections: [1] },
    { label: "Cover", sections: [2] },
  ],
  // One section: machinery value, add-on covers and existing policy.
  "machinery-breakdown-insurance": [{ label: "Machinery", sections: [1] }],
  // Commodity, voyage and packaging; transport and valuation; turnover, limits and existing policy.
  "sales-turnover-policy": [
    { label: "Shipment", sections: [1, 2] },
    { label: "Transport", sections: [3] },
    { label: "Turnover & Limits", sections: [4, 5, 6] },
  ],
  "marine-open-policy": [
    { label: "Shipment", sections: [1, 2] },
    { label: "Transport", sections: [3] },
    { label: "Turnover & Limits", sections: [4, 5] },
  ],
  // Industry and location; nature of work; sum insured and first purchase.
  "group-personal-accident-insurance": [
    { label: "Business", sections: [1] },
    { label: "Nature of Work", sections: [2] },
    { label: "Cover", sections: [3, 4] },
  ],
  // Industry and location; who to cover and number of lives; sum insured, maternity, room rent.
  "group-health-insurance": [
    { label: "Business", sections: [1] },
    { label: "Members", sections: [2, 3] },
    { label: "Benefits", sections: [4, 5, 6, 7] },
  ],
};

/** For a product not listed: its first section, then the rest. */
export const DEFAULT_STEPS: ProductStep[] = [
  { label: "Business", sections: [1] },
  { label: "Final Details", sections: [] },
];

/** The steps for a product route ("cyber-insurance"). */
export function productSteps(route: string): ProductStep[] {
  return PRODUCT_STEPS[route.replace(/^\/+|\/+$/g, "")] ?? DEFAULT_STEPS;
}

/** Which step (0-based) asks an L1 section; a section not listed goes in the last step. */
export function stepOfSection(steps: ProductStep[], section: number | undefined): number {
  const at = section === undefined ? -1 : steps.findIndex((s) => s.sections.includes(section));
  return at >= 0 ? at : Math.max(0, steps.length - 1);
}
