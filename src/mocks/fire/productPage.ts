import { deepMerge, replaceExact, type ContentOverlay } from "@/lib/overlay";
import { FIRE_CASE_G_CUSTOMER } from "./caseGCustomer";
import { productAssets } from "@/mocks/productAssets";
import { DISTRICTS, PROPERTY_TYPES } from "./options";
import type { ProductPageContent, QuoteModalField, QuoteStep } from "@/types/productPage";

/**
 * Fire over the D&O product page (src/mocks/productPage.ts), built as
 * Workmen's Compensation is (src/mocks/wc/productPage.ts). Four steps ask the
 * live Fire flow's questions (Context/live-onboarding/): Business, Cover,
 * Location, Claims.
 * No Netra, two cases: G (every new customer), H (the existing one).
 */

const WORDS = { template: "Rupees {amount}", crore: "Crore", lakh: "Lakh", thousand: "Thousand" };

const BUSINESS_FIELDS: QuoteModalField[] = [
  {
    key: "propertyType",
    label: "Type of Property",
    mandatory: true,
    control: "select",
    value: "",
    options: PROPERTY_TYPES,
    placeholder: "Search Your Type of Property",
    search: { placeholder: "Search by Keyword", empty: "No Matching Type of Property" },
    status: "empty",
  },
  {
    key: "ownership",
    label: "Do You Own or Rent the Property?",
    mandatory: true,
    control: "toggle",
    value: "",
    options: ["Owner", "Tenant"],
    optionNotes: ["I own the property where my business operates", "I rent property for my business operations"],
    status: "empty",
  },
];

/** One of the three add-on cards; at least one must be switched on. */
const addon = (key: string, label: string, image: string, body: string): QuoteModalField => ({
  key,
  label,
  control: "addon",
  value: "",
  prefix: "₹",
  placeholder: "Amount in Rupees",
  maxLength: 13,
  amountWords: WORDS,
  status: "empty",
  addon: { body, imageSrc: `/media/fire/${image}.svg`, onKey: `${key}On`, amountLabel: "Sum Insured" },
});

const COVER_FIELDS: QuoteModalField[] = [
  {
    ...addon("buildingValue", "Building", "building", "The physical structure of your business including walls, roof and foundation"),
    // A tenant insures what's inside, not the building.
    showIf: { key: "ownership", equals: "Owner" },
  },
  addon("contentValue", "Content", "content", "Your office equipment, plant, machinery, furniture and fixtures within the building"),
  addon("stockValue", "Stock", "stock", "All inventory - raw materials, unfinished and finished products"),
];

const LOCATION_FIELDS: QuoteModalField[] = [
  {
    key: "district",
    label: "Choose Your Building's District",
    mandatory: true,
    control: "select",
    value: "",
    options: DISTRICTS,
    placeholder: "Search Your District",
    search: { placeholder: "Search by Keyword", empty: "No Matching District" },
    status: "empty",
  },
  { key: "pincode", label: "Pincode of Your Building", mandatory: true, control: "text", value: "", placeholder: "Enter Pincode", inputMode: "numeric", digitsOnly: true, maxLength: 6, validate: "pincode", status: "empty" },
];

const CLAIMS_FIELDS: QuoteModalField[] = [
  { key: "claims", label: "Any Claims or Incidents in the Last 3 Years?", mandatory: true, control: "toggle", value: "", options: ["Yes", "No"], declared: true, status: "empty" },
];

/** Case G's title-click demo fill (claims is never filled), and what's on
 *  file for Case H. */
const DEMO_BUSINESS = { propertyType: "Office premises", ownership: "Owner" };
const DEMO_COVER = {
  buildingValue: "20,00,000",
  buildingValueOn: "1",
  contentValue: "5,00,000",
  contentValueOn: "1",
  stockValue: "5,00,000",
  stockValueOn: "1",
};
const DEMO_LOCATION = {
  district: "Bengaluru",
  pincode: "560102",
};

/** A step asking `fields`, on the base step's frame (the same in every case). */
const asking = (step: QuoteStep, title: string, fields: QuoteModalField[], demoFill: Record<string, string>): QuoteStep => {
  const asked = (qc: QuoteStep["cases"]["A"]) => ({ ...qc, fields, demoFill, personalize: undefined });
  return { ...step, title, cases: { A: asked(step.cases.A), B: asked(step.cases.B), C: asked(step.cases.C) } };
};

/** D&O's Profile, Business and Risk become Profile (skipped by the lead
 *  flow), Business, Cover, Location and Claims. */
const fireSteps = ([profile, business, risk]: QuoteStep[]): QuoteStep[] => [
  profile,
  asking(business, business.title, BUSINESS_FIELDS, DEMO_BUSINESS),
  asking(risk, "Cover", COVER_FIELDS, DEMO_COVER),
  asking(risk, "Location", LOCATION_FIELDS, DEMO_LOCATION),
  // Claims is never filled for them.
  asking(risk, "Claims", CLAIMS_FIELDS, {}),
];

const EXACT: Record<string, string> = {
  "Reading Director History": "Reading Property Records",
  "News, court records and filings that shape what D&O cover should cost you.":
    "News, court records and filings that shape what Fire Insurance cover should cost you.",
};

export const fireProductPageOverlay: ContentOverlay<ProductPageContent> = (base) => {
  const named = deepMerge(replaceExact(base, { ...EXACT, ...FIRE_CASE_G_CUSTOMER, ...productAssets("fire") }), {
    breadcrumbs: [{ label: "HOME", href: "#" }, { label: "Fire Insurance" }],
    title: "Get [₹50 Lakh] Cover Starting at\n[₹500/Year].",
    subtitle: "Protects your building, contents and stock against fire damage",
    media: { stillAlt: "Dithered halftone artwork for Fire insurance" },
    focusHero: {
      eyebrow: "Fire Insurance",
      coveredChips: [
        "Covers fire and lightning damage",
        "Covers explosion and implosion",
        "Covers storms and floods",
        "Covers riots and malicious damage",
        "Covers your stock and machinery",
        "Covers earthquake damage",
      ],
      privacyLine: "We only use your details to get your quotes ready.",
    },
    leadForm: {
      demoPhones: [
        { phone: "9812045673", company: "Iyer Traders", name: "Meera Iyer" },
        { phone: "6261447476", name: "Chandra Subhash" },
      ],
      demoNames: ["Iyer Traders"],
    },
    quoteModal: {
      completeToast: { description: "We're putting together your Fire Insurance quotes from our insurers." },
      validationMessages: { pincode: "Enter a 6-digit pincode" },
    },
  });
  const modal = named.quoteModal;
  const customer = modal.returningCustomer;
  return {
    ...named,
    quoteModal: {
      ...modal,
      caseMatches: modal.caseMatches.filter((m) => m.caseId === "C"),
      returningCustomer: {
        ...customer,
        companies: customer.companies.map((c) => ({
          ...c,
          // Fire's answers only. Claims stays theirs to declare.
          values: { ...DEMO_BUSINESS, ...DEMO_COVER, ...DEMO_LOCATION, email: customer.profile.email },
        })),
      },
      stepperLabels: [modal.stepperLabels[0], modal.stepperLabels[1], "Cover", "Location", "Claims"],
      steps: fireSteps(modal.steps),
    },
  };
};
