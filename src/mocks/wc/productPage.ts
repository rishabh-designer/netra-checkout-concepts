import { deepMerge, replaceExact, type ContentOverlay } from "@/lib/overlay";
import { WC_CASE_E_CUSTOMER } from "./caseECustomer";
import { productAssets } from "@/mocks/productAssets";
import type { ProductPageContent, QuoteModalField, QuoteStep } from "@/types/productPage";

/**
 * Workmen's Compensation over the D&O product page (src/mocks/productPage.ts).
 * A function overlay: strings repeated inside arrays (a scan line, a Know
 * More point) are swapped by exact value, then the object-level copy is merged on top. Hrefs are already
 * moved to /workmens-compensation-insurance before this applies.
 *
 * The Business and Cover steps ask WC's own questions (withWcQuestions);
 * pricing (title, focusHero.coverOptions) and media stay until WC has its own.
 *
 * WC has no Netra and two cases (src/lib/products.ts): E, every new
 * customer, on Case C's demo company; F, the existing customer, whose
 * answers are all on file, the email included.
 */

/* ── WC's own questions (live bimakavach.com flow, Context/wc-business-types-live.md).
   They replace D&O's Business and Risk questions outright; the steps stay
   three (Profile, skipped by the lead flow, then Business, then Cover) so
   the engine tasks and stepper labels stay index-aligned. The answers are
   flow values by key: business, workers, salary, medicalCover,
   medicalAmount, policyPeriod (checkout reads them from there). */

/** Every type the insurers rate, in their wording (one searchable list,
 *  A-Z: the live site's chips are deprecated, see the spec's 2026-12-16
 *  decision). */
const BUSINESS_TYPES = [
  // Formerly the quick picks.
  "Analytical chemists",
  "Cold Storage Warehouses",
  "Crane Drivers",
  "Electric Cables, Makers and suppliers",
  "Electrical Engineers (not manufacturers) Installation and repair of plant, fittings and Appartus incl. wireless, telephone and telegraph",

  "Aerated water manufacturers",
  "Agricultural farms",
  "Aluminium Goods Manufacture - Foundry hands, incl. Stampers",
  "Aluminium Goods Manufacture - All other employees",
  "Aluminium Goods Manufacture - Aluminium Powder and Paste Manufacturers",
  "Asbestos Cement Manufacturers - If Application work is done",
  "Asbestos Cement Manufacturers - If no Application work is done",
  "Athletic, fishing, gymnastic, cricket and golf goods manufacturers - All others employees",
  "Badami compressed coal manufactures",
  "Bakeries and biscuit factories - All Employees not engaged with Machinery",
  "Bakeries and biscuit factories - Employees engaged with Machinery",
  "Boiler Makers and Repairers Incl. Erection",
  "Brick and Tile Makers - All employees engaged in clay or blaes-getting below 6 metres excl. pit or mine",
  "Brick and Tile Makers - Where any machinery is used; excl. clay or blaes getting below 6 metres",
  "Brick and Tile Makers - Where no machinery is used; excl. clay or blaes getting below 6 metres",
  "Brush Manufacturers - All other employees",
  "Brush Manufacturers - Machinist",
  "Builders - Construction/ demolition of civil construction - Excl. blasting and tunneling",
  "Builders - Construction/ demolition of civil construction - Incl. blasting and tunneling",
  "Candle Manufacturers and Tallow Candlers",
  "Canneries - Canned food - All other employees",
  "Card, Cardboard, Strawboard and Millboard Makers",
  "Cardboard Box and Paper Box Manufacturers - All other employees",
  "Cardboard Box and Paper Box Manufacturers - Machinists",
  "Carpenters and joiners - who only undertake contracts for woodwork",
  "Chemical Works - Incl. acid, Alizarine, alkali, alum, ammonia, aniline, arsenic bichromate of potash, borax, sheep dip and soda works",
  "Chemists and Druggists (Manufacturing) and Patent Medicine Mfgrs.",
  "Clerical Staff - Engaged in trade on mercantile employment",
  "Clothing & Underclothing Mfgrs.",
  "Coach, Carriage, Bus Body and Builders Excl. Railway",
  "Coir Presses - Press employees",
  "Commercial Travellers - Employees using Motor Cycles/Scooters",
  "Confectioners- Employees engaged with machinery",
  "Confectioners- Employees not engaged with machinery",
  "Cotton Ginning and pressing Factories and Presses Excl. Calcutta and Delhi Region",
  "Cotton yarn only",
  "Dairies - Shop Risks",
  "Domestic - Utensils incl. stamping and enamelling",
  "Flour and Dal Mills",
  "Frozen Food Mfgrs.",
  "Furniture Mfgrs",
  "Ghee Mfgrs",
  "Glass Mfgrs Excl. erection and lead poisoning",
  "Glass Mfgrs Incl. erection and lead poisoning",
  "Grain Godown and Warehouse Employees",
  "Hosiery Factories",
  "Hotels - indoor",
  "Hotels - outdoor",
  "Ink Mfgrs.",
  "Insecticides/Pesticide",
  "Jute Presses - All employees",
  "Leather Goods Mfgrs.- Excl. Belting",
  "Motor Garages, Showrooms and Assemblers of Motor Vehicles - All employees",
  "Oil Mills (not mineral oils) and Oilcake Mfgrs",
  "Paint Colour and Enamal Mfgrs.",
  "Paper Mfgrs.- Machine made",
  "Pest Control and Fumigation",
  "Petro Pump Stations - Delivery",
  "Plastic Goods Mfgrs.",
  "Rice Millers - All other employees",
  "Safety Razor Blades Mfgrs.",
  "Salt Works - Excl. Mining",
  "Saw Mill and Timber Merchants All Employees",
  "Steel work or Iron Rolling Mills",
  "Tanners, Carriers and Fellomongers",
].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));

const MEDICAL_AMOUNTS = ["₹10,000", "₹25,000", "₹50,000", "₹1,00,000"];
const POLICY_PERIODS = Array.from({ length: 12 }, (_, i) => (i === 0 ? "1 Month" : `${i + 1} Months`));
const SALARY_WORDS = { template: "Rupees {amount}", crore: "Crore", lakh: "Lakh", thousand: "Thousand" };

const BUSINESS_FIELDS: QuoteModalField[] = [
  {
    key: "business",
    label: "Type of Business",
    mandatory: true,
    control: "select",
    value: "",
    options: BUSINESS_TYPES,
    placeholder: "Search Your Type of Business",
    search: { placeholder: "Search by Keyword", empty: "No Matching Type of Business" },
    status: "empty",
  },
  { key: "workers", label: "Number of Workers", mandatory: true, control: "text", value: "", placeholder: "Enter Number of Workers", inputMode: "numeric", digitsOnly: true, maxLength: 6, status: "empty" },
  { key: "salary", label: "Monthly Salary of Workers", mandatory: true, control: "text", value: "", prefix: "₹", placeholder: "Amount in Rupees", inputMode: "numeric", maxLength: 11, amountWords: SALARY_WORDS, status: "empty" },
];

const COVER_FIELDS: QuoteModalField[] = [
  {
    key: "medicalCover",
    label: "Do You Need Medical Expenses Coverage?",
    mandatory: true,
    control: "toggle",
    value: "Yes",
    options: ["Yes", "No"],
    optionNotes: ["Your workers' medical expenses will be covered", "Your workers' medical expenses will not be covered"],
    status: "success",
  },
  {
    key: "medicalAmount",
    label: "Medical Expenses Amount",
    mandatory: true,
    control: "chips",
    value: "₹25,000",
    options: MEDICAL_AMOUNTS,
    showIf: { key: "medicalCover", equals: "Yes" },
    status: "success",
  },
  {
    key: "policyPeriod",
    label: "How Long Do You Need This Policy?",
    mandatory: true,
    control: "select",
    value: "12 Months",
    placeholder: "Select Policy Period",
    options: POLICY_PERIODS,
    status: "success",
  },
];

/** Case E's title-click demo fill, and what's on file for Case F. */
const DEMO_BUSINESS = { business: "Crane Drivers", workers: "10", salary: "15,000" };
const DEMO_COVER = { medicalCover: "Yes", medicalAmount: "₹25,000", policyPeriod: "12 Months" };

/** The same questions in every case (WC runs on Case C's: E and F both). */
const withWcQuestions = (step: QuoteStep): QuoteStep => {
  if (step.key !== "business" && step.key !== "insurance") return step;
  const business = step.key === "business";
  const fields = business ? BUSINESS_FIELDS : COVER_FIELDS;
  const demoFill = business ? DEMO_BUSINESS : DEMO_COVER;
  const asked = (qc: QuoteStep["cases"]["A"]) => ({ ...qc, fields, demoFill, personalize: undefined });
  return {
    ...step,
    title: business ? step.title : "Cover",
    cases: { A: asked(step.cases.A), B: asked(step.cases.B), C: asked(step.cases.C) },
  };
};

const WC_EXACT: Record<string, string> = {
  // Business step scan line.
  "Reading Director History": "Reading Workforce Records",
  // Know More: "Reads Your Risk".
  "News, court records and filings that shape what D&O cover should cost you.":
    "News, court records and filings that shape what Workmen's Compensation cover should cost you.",
};

export const wcProductPageOverlay: ContentOverlay<ProductPageContent> = (base) => {
  const named = deepMerge(replaceExact(base, { ...WC_EXACT, ...WC_CASE_E_CUSTOMER, ...productAssets("wc") }), {
    breadcrumbs: [{ label: "HOME", href: "#" }, { label: "Workmen's Compensation Insurance" }],
    title: "Get [₹15 Lakh] Cover Starting at\n[₹1,200/Year].",
    subtitle: "Protects workers when workplace accidents cause injury or death",
    media: { stillAlt: "Dithered halftone artwork for Workmen's Compensation insurance" },
    focusHero: {
      eyebrow: "Workmen's Compensation Insurance",
      coveredChips: [
        "Covers medical costs for injured workers",
        "Covers compensation for injury & disability",
        "Covers death benefits for families",
        "Covers occupational diseases",
        "Covers legal costs of worker claims",
        "Covers wages lost during recovery",
      ],
      // No public-records lookup without Netra.
      privacyLine: "We only use your details to get your quotes ready.",
    },
    leadForm: {
      // The demo customers (either info icon cycles them): a new one (E)
      // and the existing one (F).
      demoPhones: [
        { phone: "9724158360", company: "RS Enterprise", name: "Raj Solanki" },
        { phone: "6261447476", name: "Chandra Subhash" },
      ],
      demoNames: ["RS Enterprise"],
    },
    quoteModal: {
      completeToast: { description: "We're putting together your Workmen's Compensation quotes from our insurers." },
    },
  });
  const modal = named.quoteModal;
  const customer = modal.returningCustomer;
  return {
    ...named,
    quoteModal: {
      ...modal,
      // Every new customer is Case E; Case C's company is E's demo company.
      caseMatches: modal.caseMatches.filter((m) => m.caseId === "C"),
      returningCustomer: {
        ...customer,
        companies: customer.companies.map((c) => ({
          ...c,
          // WC's answers only (none of D&O's company details).
          values: { ...DEMO_BUSINESS, ...DEMO_COVER, email: customer.profile.email },
        })),
      },
      stepperLabels: modal.stepperLabels.map((l, i) => (i === 2 ? "Cover" : l)),
      steps: modal.steps.map(withWcQuestions),
    },
  };
};
