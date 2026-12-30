/**
 * The onboarding's steps per product, by product route: what the step pills and title say (the
 * design's), and which of the site's L1 questions each step asks. Only what's shown together: the
 * questions, their options and their answers are the site's (lib/live/question-plan.ts).
 *
 * Sections the classic flow leaves to the quotes page (is_shown_in_quote_page) are asked here too, so
 * they're included. A section not listed here falls into the last step; a product not listed gets
 * DEFAULT_STEPS. Products with no L1 questions (Marine, Office Package, Public Liability, E&O) have no
 * steps: the company popup is their last form.
 */
export interface ProductStep {
  label: string;
  /** L1 section numbers (bk_l1_question.section) asked in this step. */
  sections: number[];
  /** Questions asked here whatever their section, by words in the site's label or by question type. */
  asks?: RegExp;
  /** Questions in the design's order, by words in the site's label; the others keep their places. */
  order?: RegExp[];
  /** The coverage question is asked here. Not set on any step: last thing in the last step. */
  coverage?: true;
  /** One screen per section, as the classic form (products without a design). */
  apart?: true;
}

/** The design's Business and Cover (its Risk step asks only what the site doesn't). */
const LIABILITY_STEPS: ProductStep[] = [
  { label: "Business", sections: [1], asks: /subsidiar/i },
  { label: "Cover", sections: [2, 3, 4, 5, 6] },
];

const BUSINESS_ORDER = [/type of business/i, /coverage/i, /turnover/i, /nature/i];
const CUSTOM_DUTY_FIRST = [/custom duty/i, /air freight/i];

export const PRODUCT_STEPS: Readonly<Record<string, ProductStep[]>> = {
  // Company type, business, turnover; then existing policy, claims and coverage.
  "directors-and-officers-insurance": [
    { label: "Business", sections: [1] },
    { label: "Risk", sections: [2, 3] },
  ],
  // Business and subsidiaries; then existing policy, claims and coverage.
  "professional-indemnity-insurance": LIABILITY_STEPS,
  "general-liability-insurance": LIABILITY_STEPS,
  "cyber-insurance": LIABILITY_STEPS,
  // Business and coverage; existing policy.
  "product-liability-insurance": [
    { label: "Business", sections: [1], coverage: true, order: BUSINESS_ORDER },
    { label: "Policy", sections: [2] },
  ],
  // Business and coverage; existing policy; claims.
  "commercial-crime-insurance": [
    { label: "Business", sections: [1], coverage: true, order: BUSINESS_ORDER },
    { label: "Policy", sections: [2] },
    { label: "Claims", sections: [3] },
  ],
  // Type of business, workers and salaries; medical expenses and policy period.
  "workmens-compensation-insurance": [
    { label: "Business", sections: [1] },
    { label: "Cover", sections: [2, 3] },
  ],
  // Property type and ownership; building, content and stock values; district and pincode; claims.
  "fire-and-burglary-insurance": [
    { label: "Business", sections: [1] },
    { label: "Cover", sections: [2] },
    { label: "Location", sections: [3] },
    { label: "Claims", sections: [4] },
  ],
  // Risk exposure, category and periods; project value and its covers.
  "contractor-all-risk-policy": [
    { label: "Project", sections: [1] },
    { label: "Cover", sections: [2] },
  ],
  "erection-all-risk-insurance": [
    { label: "Project", sections: [1] },
    { label: "Cover", sections: [2] },
  ],
  // City and total sum insured; policy and machinery details; machinery value and its covers.
  "contractor-plant-and-machinery-insurance": [
    { label: "Location", sections: [1] },
    { label: "Machinery", sections: [2], order: [/public road/i, /\bRTO\b/i] },
    { label: "Cover", sections: [], asks: /^project-value$/ },
  ],
  // Commodity, voyage and packaging; transport, sum insured and valuation; invoice.
  "single-transit-policy": [
    { label: "Shipment", sections: [1], apart: true },
    { label: "Transport & Value", sections: [2], apart: true },
    { label: "Invoice", sections: [3], apart: true },
  ],
  // Existing fire policy (or the property's details); gross profit and indemnity; first purchase and claims.
  "fire-loss-of-profit-insurance-policy": [
    { label: "Policy", sections: [1] },
    { label: "Cover", sections: [], asks: /gross profit|indemnity period/i },
    { label: "Claims", sections: [2] },
  ],
  // Existing machinery policy (or the machinery's details); gross profit, indemnity and imports; existing MLOP policy.
  "machinery-loss-of-profit-insurance": [
    { label: "Policy", sections: [1] },
    { label: "Cover", sections: [], asks: /gross profit|indemnity period|imported/i },
    { label: "Claims", sections: [2] },
  ],
  // Machinery value and its extra covers; existing policy and claims.
  "machinery-breakdown-insurance": [
    { label: "Machinery", sections: [1], order: CUSTOM_DUTY_FIRST },
    { label: "Claims", sections: [], asks: /existing|claims/i },
  ],
  // Commodity, voyage and packaging; transport and valuation; turnover, limits and existing policy.
  "sales-turnover-policy": [
    { label: "Shipment", sections: [1, 2], apart: true },
    { label: "Transport", sections: [3], apart: true },
    { label: "Turnover & Limits", sections: [4, 5, 6], apart: true },
  ],
  "marine-open-policy": [
    { label: "Shipment", sections: [1, 2], apart: true },
    { label: "Transport", sections: [3], apart: true },
    { label: "Turnover & Limits", sections: [4, 5], apart: true },
  ],
  // Industry and location; nature of work; sum insured and first purchase.
  "group-personal-accident-insurance": [
    { label: "Business", sections: [1], apart: true },
    { label: "Nature of Work", sections: [2], apart: true },
    { label: "Cover", sections: [3, 4], apart: true },
  ],
  // Industry and location; who to cover and number of lives; sum insured, maternity, room rent.
  "group-health-insurance": [
    { label: "Business", sections: [1], apart: true },
    { label: "Members", sections: [2, 3], apart: true },
    { label: "Benefits", sections: [4, 5, 6, 7], apart: true },
  ],
};

/** For a product not listed: its first section, then the rest. */
export const DEFAULT_STEPS: ProductStep[] = [
  { label: "Business", sections: [1], apart: true },
  { label: "Final Details", sections: [], apart: true },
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

/** Which step (0-based) asks a question: the one that names it, else its section's. */
export function stepOfQuestion(steps: ProductStep[], question: { section: number; questionLabel?: string; questionType?: string }): number {
  const named = steps.findIndex((s) => s.asks?.test(question.questionLabel ?? "") || s.asks?.test(question.questionType ?? ""));
  return named >= 0 ? named : stepOfSection(steps, question.section);
}
