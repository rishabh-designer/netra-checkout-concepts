import type { ContentOverlay, DeepPartial } from "@/lib/overlay";
import { deepMerge, replaceExact } from "@/lib/overlay";
import { productAssets } from "@/mocks/productAssets";
import type { ProductPageContent, QuoteModalField, QuoteStep } from "@/types/productPage";

/**
 * The onboarding shared by the researched liability products (E&O, CGL). Three
 * steps after Profile: Risk asks the underwriting engine's questions (below
 * CIN/PAN, which BimaNetra reads from the company name), then Business and
 * Cover ask the live flow's L1 questions. BimaNetra researches them, so D&O's
 * demo companies and cases (A confirmed, B guessed, C nothing found) carry over.
 */

export type Answers = Record<string, string | undefined>;

const DISCLAIMER = "Fetched from publicly available sources. BimaNetra can make mistakes.";
const search = { placeholder: "Search by Keyword", empty: "No Matches" };

export const select = (key: string, label: string, options: string[], placeholder: string): QuoteModalField => ({
  key, label, mandatory: true, control: "select", value: "", options, placeholder, search, status: "empty",
});
/** The customer's own declaration: never researched or prefilled. */
export const declared = (field: QuoteModalField): QuoteModalField => ({ ...field, declared: true });
export const yesNo = (key: string, label: string): QuoteModalField =>
  declared({ key, label, mandatory: true, control: "toggle", value: "", options: ["Yes", "No"], status: "empty" });

/** What BimaNetra found: confirmed (A), or a web guess to check (B). */
export const found = (field: QuoteModalField, value: string | undefined, guess = false): QuoteModalField =>
  value ? { ...field, value, status: guess ? "fuzzy" : "success", helpText: guess ? DISCLAIMER : field.helpText } : field;

export const INSURERS = ["Bajaj General Insurance", "Generali Central Insurance", "HDFC ERGO General Insurance", "ICICI Lombard General Insurance", "IFFCO Tokio General Insurance", "SBI General Insurance", "The New India Assurance Co. Ltd.", "Other"];

/** One step over a D&O frame (whose research panels it keeps). */
const asking = (
  frame: QuoteStep,
  key: string,
  title: string,
  fields: (a: Answers, guess: boolean) => QuoteModalField[],
  answers: { a: Answers; b: Answers },
  demo: StepDemo,
): QuoteStep => {
  const { A, B, C } = frame.cases;
  const asked = (qc: typeof A, list: QuoteModalField[], demoFill: Record<string, string>) => ({ ...qc, fields: list, demoFill, personalize: undefined });
  return {
    ...frame,
    key,
    title,
    cases: {
      A: asked(A, fields(answers.a, false), demo.matched),
      B: asked(B, fields(answers.b, true), demo.matched),
      C: asked(C, fields({}, false), demo.blank),
    },
  };
};

/** The title-click demo fill; Yes/No declarations are never filled. */
interface StepDemo {
  matched: Record<string, string>;
  blank: Record<string, string>;
}

export interface NetraFlow {
  product: "eo" | "cgl";
  /** D&O strings swapped whole. */
  exact: Record<string, string>;
  page: DeepPartial<ProductPageContent>;
  /** What BimaNetra finds for Cases A and B. */
  found: { a: Answers; b: Answers };
  steps: Record<"risk" | "business" | "cover", { fields: (a: Answers, guess: boolean) => QuoteModalField[]; demo: StepDemo }>;
}

export const netraProductOverlay = (flow: NetraFlow): ContentOverlay<ProductPageContent> => (base) => {
  const named = deepMerge<ProductPageContent>(replaceExact(base, { ...flow.exact, ...productAssets(flow.product) }), flow.page);
  const modal = named.quoteModal;
  const [profile, business, risk] = modal.steps;
  const [profileTask, businessTask, riskTask] = modal.engine.tasks;
  const customer = modal.returningCustomer;
  const { risk: r, business: b, cover: c } = flow.steps;
  return {
    ...named,
    quoteModal: {
      ...modal,
      returningCustomer: {
        ...customer,
        companies: customer.companies.map((co) => ({
          ...co,
          // Declarations stay theirs to answer.
          values: { ...flow.found.a, email: customer.profile.email } as Record<string, string>,
        })),
      },
      stepperLabels: [modal.stepperLabels[0], "Risk", "Business", "Cover"],
      engine: {
        ...modal.engine,
        headingLabels: [modal.engine.headingLabels[0], "Assessing Risk", "Assessing Business", "Assessing Cover"],
        tasks: [
          profileTask,
          { ...riskTask, scanLines: ["Probing MCA Data", "Reading Service Profile", "Understanding Risk"] },
          { ...businessTask, scanLines: ["Probing MCA Data", "Studying Company Financials", "Assessing Business"] },
          {
            ...riskTask,
            activeLabel: "Assessing Cover",
            waitingLabel: "Cover Assessed. Waiting for Confirmation",
            doneLabel: "Cover Selected",
            scanLines: ["Assessing Business", "Understanding Risk", "Calculating Coverage"],
          },
        ],
      },
      steps: [
        profile,
        asking(business, "risk", "Risk", r.fields, flow.found, r.demo),
        asking(risk, "business", "Business", b.fields, flow.found, b.demo),
        asking(risk, "cover", "Cover", c.fields, flow.found, c.demo),
      ],
    },
  };
};
