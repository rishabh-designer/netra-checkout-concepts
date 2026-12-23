import { deepMerge, replaceExact, type ContentOverlay } from "@/lib/overlay";
import { FIRE_CASE_G_CUSTOMER } from "@/mocks/fire/caseGCustomer";
import { productAssets } from "@/mocks/productAssets";
import { ENGINEERING, type EngineeringId } from "./products";
import { ENGINEERING_STEPS, type EngineeringStep } from "./questions";
import { PROPERTY, type PropertyId } from "@/mocks/property/products";
import { PROPERTY_STEPS } from "@/mocks/property/questions";
import type { ProductPageContent, QuoteStep } from "@/types/productPage";

/**
 * One Engineering or Property product over the D&O product page, built as Fire is
 * (src/mocks/fire/productPage.ts). The demo customer is Fire's.
 */
const INFO = { ...ENGINEERING, ...PROPERTY };
const STEPS = { ...ENGINEERING_STEPS, ...PROPERTY_STEPS };
const PRICES: Partial<Record<EngineeringId | PropertyId, string>> = { marine: "₹7,000", pl: "₹4,000", crime: "₹7,872" };
/** The headline's cover and starting price, as the live pages state them. */
const PRICE = (id: EngineeringId | PropertyId) => (PRICES[id] ? `Get [₹25 Lakh] Cover Starting at\n[${PRICES[id]}/Year].` : id in PROPERTY ? "Get [₹50 Lakh] Cover Starting at\n[₹7,000/Year]." : "Get [₹1 Crore] Cover Starting at\n[₹4,500/Year].");

const overlay = (id: EngineeringId | PropertyId): ContentOverlay<ProductPageContent> => (base) => {
  const { name, subtitle, covered, base: path } = INFO[id];
  const steps = STEPS[id];
  const named = deepMerge(replaceExact(base, { ...FIRE_CASE_G_CUSTOMER, ...productAssets(id) }), {
    // No "Immediate Purchase": no insurer prices these online.
    tags: [],
    breadcrumbs: [{ label: "HOME", href: path }, { label: name }],
    title: PRICE(id),
    subtitle,
    media: { stillAlt: `Dithered halftone artwork for ${name}` },
    focusHero: { eyebrow: name, coveredChips: covered, privacyLine: "We only use your details to get your quotes ready." },
    leadForm: {
      demoPhones: [
        { phone: "9812045673", company: "Iyer Traders", name: "Meera Iyer" },
        { phone: "6261447476", name: "Chandra Subhash" },
      ],
      demoNames: ["Iyer Traders"],
      // An expert sends the quotes: nothing is promised in minutes.
      ctaMeta: "",
    },
    quoteModal: { ctaLabel: "Get My Quotes", completeToast: { description: `We're sending your ${name} details to our experts.` } },
  });
  const modal = named.quoteModal;
  const [profile, business, risk] = modal.steps;
  const asking = (frame: QuoteStep, { label, fields, demo }: EngineeringStep): QuoteStep => {
    const asked = (qc: QuoteStep["cases"]["A"]) => ({ ...qc, fields, demoFill: demo, personalize: undefined });
    return { ...frame, title: label, cases: { A: asked(frame.cases.A), B: asked(frame.cases.B), C: asked(frame.cases.C) } };
  };
  const [first, ...rest] = steps;
  const onFile: Record<string, string> = Object.assign({}, ...steps.map((s) => s.demo));
  return {
    ...named,
    quoteModal: {
      ...modal,
      caseMatches: modal.caseMatches.filter((m) => m.caseId === "C"),
      returningCustomer: {
        ...modal.returningCustomer,
        companies: modal.returningCustomer.companies.map((c) => ({
          ...c,
          values: { ...onFile, email: modal.returningCustomer.profile.email },
        })),
      },
      stepperLabels: [modal.stepperLabels[0], ...steps.map((s) => s.label)],
      // No questions (Office Package, Marine): Profile alone.
      steps: first ? [profile, asking(business, first), ...rest.map((s) => asking(risk, s))] : [profile],
    },
  };
};

export const engineeringProductPageOverlays = { car: overlay("car"), ear: overlay("ear"), cpm: overlay("cpm") };

export const propertyProductPageOverlays = { flop: overlay("flop"), mbd: overlay("mbd"), mlop: overlay("mlop"), office: overlay("office"), marine: overlay("marine"), pl: overlay("pl"), crime: overlay("crime") };
