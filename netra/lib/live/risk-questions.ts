import { PRODUCT_ROUTE_BY_SHORT_NAME } from "@/config/productRoutes";

/**
 * The onboarding's Risk step: the underwriting engine's proposal questions for E&O / PI and CGL, asked first,
 * right after the company popup. Labels are the design's; `value` is the engine's own option key (its proposal
 * forms, 30 Dec 2026).
 *
 * The gateway has no route that takes these answers yet, so they stay in this tab (saveRiskAnswers) and change
 * neither the quotes nor the score.
 */
interface RiskQuestionBase {
  key: string;
  label: string;
  placeholder?: string;
  tooltip?: string;
}
export type RiskQuestion = RiskQuestionBase &
  (
    | { type: "select"; options: { value: string; label: string }[] }
    | { type: "yesNo" }
    /** A whole number from min to max. */
    | { type: "number"; min: number; max: number; error: string }
  );

/** By question key: an option's engine key, "yes" / "no", or digits. */
export type RiskAnswers = Record<string, string>;

const EO: RiskQuestion[] = [
  {
    key: "natureOfServices", label: "Nature of Services", type: "select", placeholder: "Select Your Services",
    options: [
      { value: "low_risk", label: "Low Risk (IT Support, Training, Staffing)" },
      { value: "medium_low", label: "Medium-Low (Marketing, HR Consulting)" },
      { value: "medium", label: "Medium (IT Consulting, Engineering)" },
      { value: "medium_high", label: "Medium-High (Legal, Financial Advisory)" },
      { value: "high_risk", label: "High Risk (Medical, Actuarial, Valuation)" },
    ],
  },
  {
    key: "topClientRevenue", label: "Top Client Revenue %", type: "number", min: 0, max: 100, placeholder: "e.g. 25",
    tooltip: "The share of your yearly revenue that comes from your largest client", error: "Enter a number from 0 to 100",
  },
  {
    key: "contractualLiability", label: "Contractual Liability", type: "select", placeholder: "Select Your Contracts",
    options: [
      { value: "all_capped", label: "All Contracts Have Liability Caps" },
      { value: "most_capped", label: "Most Contracts Capped" },
      { value: "mixed_uncapped", label: "Mixed - Some Uncapped" },
      { value: "no_limitation", label: "No Limitation Clauses" },
    ],
  },
  {
    key: "priorClaims", label: "Prior Claims", type: "select", placeholder: "Select Your Claims History",
    options: [
      { value: "no_claims", label: "No Prior Claims" },
      { value: "one_old", label: "1 Claim More Than 3 Years Ago" },
      { value: "one_recent", label: "1 Claim in the Last 3 Years" },
      { value: "multiple", label: "2+ Claims in the Last 3 Years" },
      { value: "active", label: "Active Unsettled Claim" },
    ],
  },
];

const CGL: RiskQuestion[] = [
  {
    key: "premisesType", label: "Premises Type", type: "select", placeholder: "Select Your Premises",
    options: [
      { value: "office_no_public", label: "Office Only, No Public Access" },
      { value: "office_limited_visitors", label: "Office With Limited Visitors" },
      { value: "retail_moderate", label: "Retail/Commercial, Moderate Footfall" },
      { value: "factory_contractor", label: "Factory/Warehouse With Contractors" },
      { value: "high_footfall_public", label: "High-Footfall Public Premises" },
    ],
  },
  { key: "locations", label: "Number of Locations", type: "number", min: 1, max: 9999, placeholder: "e.g. 1", error: "Enter 1 or more" },
  {
    key: "safetyCompliance", label: "Safety Compliance", type: "select", placeholder: "Select Your Compliance",
    options: [
      { value: "fully_compliant", label: "All Compliances in Place" },
      { value: "minor_gaps", label: "Minor Gaps" },
      { value: "one_major_gap", label: "1 Major Gap" },
      { value: "multiple_major_gaps", label: "Multiple Major Gaps" },
    ],
  },
  { key: "noFactoryLicence", label: "Are You Without a Factory Act Licence?", type: "yesNo" },
  {
    key: "priorClaims", label: "Prior Claims", type: "select", placeholder: "Select Your Claims History",
    options: [
      { value: "no_claims", label: "No Prior Claims" },
      { value: "one_old", label: "1 Claim More Than 3 Years Ago" },
      { value: "one_recent", label: "1 Claim in the Last 3 Years" },
      { value: "multiple", label: "2+ Claims" },
      { value: "active", label: "Fatal Accident Pending" },
    ],
  },
  { key: "injuryClaims", label: "3 or More Bodily Injury Claims in the Last 2 Years?", type: "yesNo" },
];

const BY_ROUTE: Readonly<Record<string, RiskQuestion[]>> = {
  "professional-indemnity-insurance": EO,
  "general-liability-insurance": CGL,
};

export interface RiskForm {
  /** The product's route: what its answers are kept under. */
  product: string;
  questions: RiskQuestion[];
}

/** StateContext's currentProduct's Risk step, for a product that has one. */
export function riskFormFor(product: { shortName?: string } | null | undefined): RiskForm | undefined {
  const href = product?.shortName && (PRODUCT_ROUTE_BY_SHORT_NAME as Record<string, string>)[product.shortName];
  const route = href ? href.replace(/^\/+|\/+$/g, "") : "";
  return BY_ROUTE[route] && { product: route, questions: BY_ROUTE[route] };
}

/** What's wrong with an answer: undefined when it's fine, "" when it's still to be given. */
export function riskError(question: RiskQuestion, answer: string | undefined): string | undefined {
  if (!answer) return "";
  if (question.type !== "number") return undefined;
  const n = Number(answer);
  return /^\d+$/.test(answer) && n >= question.min && n <= question.max ? undefined : question.error;
}

export const riskComplete = (questions: RiskQuestion[], answers: RiskAnswers) =>
  questions.every((q) => riskError(q, answers[q.key]) === undefined);

const storageKey = (product: string, companyId: string | number) => `netra_risk:${product}:${companyId}`;

/** Keeps the company's answers in this tab, until the gateway can take them. */
export function saveRiskAnswers(product: string, companyId: string | number, answers: RiskAnswers): void {
  try {
    window.sessionStorage.setItem(storageKey(product, companyId), JSON.stringify(answers));
  } catch {
    // Storage blocked: asked again next time.
  }
}

/** The company's answers from earlier in this tab. */
export function savedRiskAnswers(product: string, companyId: string | number): RiskAnswers {
  try {
    return JSON.parse(window.sessionStorage.getItem(storageKey(product, companyId)) ?? "{}") as RiskAnswers;
  } catch {
    return {};
  }
}
