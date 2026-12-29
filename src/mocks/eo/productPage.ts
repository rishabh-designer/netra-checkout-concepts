import { deepMerge, replaceExact, type ContentOverlay } from "@/lib/overlay";
import { productAssets } from "@/mocks/productAssets";
import type { ProductPageContent, QuoteModalField, QuoteStep } from "@/types/productPage";

/**
 * Professional Indemnity (E&O) over the D&O product page. Three steps after
 * Profile: Risk asks the underwriting engine's questions (below CIN/PAN, which
 * BimaNetra reads from the company name), then Business and Cover ask the live
 * flow's L1 questions. BimaNetra researches them, so D&O's demo companies and its
 * cases (A confirmed, B guessed, C nothing found) carry over.
 */

const SERVICES = [
  "Low Risk (IT Support, Training, Staffing)",
  "Medium-Low (Marketing, HR Consulting)",
  "Medium (IT Consulting, Engineering)",
  "Medium-High (Legal, Financial Advisory)",
  "High Risk (Medical, Actuarial, Valuation)",
];
const CONTRACTS = ["All Contracts Have Liability Caps", "Most Contracts Capped", "Mixed - Some Uncapped", "No Limitation Clauses"];
const PRIOR_CLAIMS = ["No Prior Claims", "1 Claim More Than 3 Years Ago", "1 Claim in the Last 3 Years", "2+ Claims in the Last 3 Years", "Active Unsettled Claim"];

const BUSINESS_TYPES = ["BPO/KPO/Consulting", "Engineering/Architect/Construction Contractors", "FinTech", "HR Consulting & Staffing", "Technology, IT & Digital Businesses", "Others"];
const OTHER_TYPES = [
  "Accountants/Auditors/Bookkeeping", "Banks and NBFCs", "Digital Marketing, Creative & Media", "Edtech/Educational Institutes",
  "Finance & Insurance", "General Business & Miscellaneous", "Healthcare & Medical", "Hospitality, Tourism & Leisure",
  "Legal Consultancy", "Logistics & Transport", "Manufacturing & Industrial", "Non-Profit & Associations",
  "Property & Real Estate", "Retail & Wholesale", "Science & Research", "Utility",
];
const COVERAGE = ["₹25 Lakh", "₹50 Lakh", "₹1 Cr", "₹2 Cr", "₹3 Cr", "₹4 Cr", "₹5 Cr", "₹8 Cr", "₹10 Cr", "₹12 Cr", "₹15 Cr", "₹16 Cr", "₹18 Cr", "₹20 Cr", "₹21 Cr", "₹24 Cr", "₹25 Cr"];
const TURNOVER = ["Up to ₹1 Cr", "₹1 Cr to ₹5 Cr", "₹5 Cr to ₹50 Cr", "₹50 Cr to ₹100 Cr", "₹100 Cr to ₹250 Cr", "₹250 Cr to ₹500 Cr", "₹500 Cr to ₹700 Cr", "₹700 Cr and Above"];
const NATURE = ["One Person Company", "Private Limited Company (Pvt. Ltd.)", "Public Limited Company (PLC)", "Limited Liability Partnership (LLP)", "Sole Proprietorship", "Individual Person"];
const INSURERS = ["Bajaj General Insurance", "Generali Central Insurance", "HDFC ERGO General Insurance", "ICICI Lombard General Insurance", "IFFCO Tokio General Insurance", "SBI General Insurance", "The New India Assurance Co. Ltd.", "Other"];

const DISCLAIMER = "Fetched from publicly available sources. BimaNetra can make mistakes.";

const search = { placeholder: "Search by Keyword", empty: "No Matches" };
const select = (key: string, label: string, options: string[], placeholder: string): QuoteModalField => ({
  key, label, mandatory: true, control: "select", value: "", options, placeholder, search, status: "empty",
});
/** The customer's own declaration: never researched or prefilled. */
const declared = (field: QuoteModalField): QuoteModalField => ({ ...field, declared: true });
const yesNo = (key: string, label: string): QuoteModalField =>
  declared({ key, label, mandatory: true, control: "toggle", value: "", options: ["Yes", "No"], status: "empty" });

/** What BimaNetra found: confirmed (A), or a web guess to check (B). */
const found = (field: QuoteModalField, value: string, guess = false): QuoteModalField => ({
  ...field, value, status: guess ? "fuzzy" : "success", helpText: guess ? DISCLAIMER : field.helpText,
});

type Answers = Partial<Record<"services" | "businessType" | "otherType" | "turnover" | "nature" | "coverage", string>>;

const riskFields = (a: Answers, guess: boolean): QuoteModalField[] => {
  const services = select("services", "Nature of Services", SERVICES, "Select Your Services");
  return [
    a.services ? found(services, a.services, guess) : services,
    declared({
      key: "topClient", label: "Top Client Revenue %", mandatory: true, control: "text", value: "", placeholder: "e.g. 25",
      inputMode: "numeric", digitsOnly: true, maxLength: 3, validate: "percent", status: "empty",
      infoTooltip: "The share of your yearly revenue that comes from your largest client",
    }),
    declared(select("contracts", "Contractual Liability", CONTRACTS, "Select Your Contracts")),
    declared(select("priorClaims", "Prior Claims", PRIOR_CLAIMS, "Select Your Claims History")),
  ];
};

const businessFields = (a: Answers, guess: boolean): QuoteModalField[] => {
  const type = select("businessType", "Type of Business", BUSINESS_TYPES, "Select Your Type of Business");
  const turnover = select("turnover", "Company's Annual Turnover", TURNOVER, "Select Annual Turnover");
  const nature = select("nature", "Nature of Your Company", NATURE, "Select the Nature");
  const other: QuoteModalField = { ...select("otherType", "Other Type of Business", OTHER_TYPES, "Select Your Type of Business"), showIf: { key: "businessType", equals: "Others" } };
  return [
    a.businessType ? found(type, a.businessType, guess) : type,
    a.otherType ? found(other, a.otherType, guess) : other,
    a.turnover ? found(turnover, a.turnover) : turnover,
    a.nature ? found(nature, a.nature) : nature,
  ];
};

/** The third step; the lead flow asks the email here, before the cover. */
const coverFields = (a: Answers): QuoteModalField[] => {
  const coverage = select("coverage", "How Much Coverage Do You Need?", COVERAGE, "Select Your Coverage");
  return [
    yesNo("existingPolicy", "Do You Have an Existing Professional Indemnity Policy?"),
    { ...select("currentInsurer", "Current Insurance Company", INSURERS, "Select Your Insurer"), declared: true, showIf: { key: "existingPolicy", equals: "Yes" } },
    yesNo("claims5y", "Any Claims or Incidents in the Last 5 Years?"),
    a.coverage ? { ...found(coverage, a.coverage), helpText: "Typical for businesses your size", helpTone: "success" } : coverage,
  ];
};

const FOUND_A: Answers = { services: SERVICES[1], businessType: "Others", otherType: "Retail & Wholesale", turnover: "₹5 Cr to ₹50 Cr", nature: NATURE[1], coverage: "₹1 Cr" };
const FOUND_B: Answers = { services: SERVICES[1], businessType: "Others", otherType: "Retail & Wholesale", nature: NATURE[3], coverage: "₹50 Lakh" };

/** The title-click demo fill; the two Yes/No declarations are never filled. */
const DEMO_RISK = { topClient: "25", contracts: CONTRACTS[1], priorClaims: PRIOR_CLAIMS[0] };
const DEMO_C_RISK = { ...DEMO_RISK, services: SERVICES[2] };
const DEMO_C_BUSINESS = { businessType: BUSINESS_TYPES[4], turnover: TURNOVER[0], nature: NATURE[3] };

/** One step over a D&O frame (whose research panels it keeps). */
const asking = (
  frame: QuoteStep,
  key: string,
  title: string,
  fields: (a: Answers, guess: boolean) => QuoteModalField[],
  demo: { matched: Record<string, string>; blank: Record<string, string> },
): QuoteStep => {
  const { A, B, C } = frame.cases;
  const asked = (qc: typeof A, list: QuoteModalField[], demoFill: Record<string, string>) => ({ ...qc, fields: list, demoFill, personalize: undefined });
  return {
    ...frame,
    key,
    title,
    cases: {
      A: asked(A, fields(FOUND_A, false), demo.matched),
      B: asked(B, fields(FOUND_B, true), demo.matched),
      C: asked(C, fields({}, false), demo.blank),
    },
  };
};

const EXACT: Record<string, string> = {
  "News, court records and filings that shape what D&O cover should cost you.":
    "News, court records and filings that shape what Professional Indemnity cover should cost you.",
  "We're putting together your personalised D&O quotes from our insurers.":
    "We're putting together your Professional Indemnity quotes from our insurers.",
};

export const eoProductPageOverlay: ContentOverlay<ProductPageContent> = (base) => {
  const named = deepMerge(replaceExact(base, { ...EXACT, ...productAssets("eo") }), {
    breadcrumbs: [{ label: "HOME", href: "/professional-indemnity-insurance" }, { label: "Professional Indemnity Insurance" }],
    title: "Get [₹25 Lakh] Cover at\n[₹10,000/Year].",
    subtitle: "Protects professionals if their work causes loss or damage to clients",
    stats: [
      { value: "5,000", label: "Companies Covered" },
      { value: "80%", label: "Claims Settled in 40 Days" },
      { value: "98%", label: "Client Retention" },
    ],
    media: { stillAlt: "Dithered halftone artwork for Professional Indemnity insurance" },
    focusHero: {
      eyebrow: "Professional Indemnity Insurance",
      coverOptions: [{ cover: "₹25 Lakh", price: "₹10,000" }],
      defaultCover: "₹25 Lakh",
      coveredChips: [
        "Covers professional negligence",
        "Covers legal & defence costs",
        "Covers breach of confidentiality",
        "Covers breach of privacy",
        "Covers defamation claims",
        "Covers loss of client documents",
      ],
    },
  });
  const modal = named.quoteModal;
  const [profile, business, risk] = modal.steps;
  const [profileTask, businessTask, riskTask] = modal.engine.tasks;
  const customer = modal.returningCustomer;
  return {
    ...named,
    quoteModal: {
      ...modal,
      returningCustomer: {
        ...customer,
        companies: customer.companies.map((c) => ({
          ...c,
          // Declarations stay theirs to answer.
          values: { ...FOUND_A, email: customer.profile.email },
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
        asking(business, "risk", "Risk", riskFields, { matched: DEMO_RISK, blank: DEMO_C_RISK }),
        asking(risk, "business", "Business", businessFields, {
          matched: { turnover: "₹5 Cr to ₹50 Cr" },
          blank: DEMO_C_BUSINESS,
        }),
        asking(risk, "cover", "Cover", coverFields, { matched: {}, blank: { coverage: COVERAGE[0] } }),
      ],
    },
  };
};
