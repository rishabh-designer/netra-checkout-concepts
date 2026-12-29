import { deepMerge, replaceExact, type ContentOverlay, type DeepPartial } from "@/lib/overlay";
import { netraScore, type CaseScore } from "@/mocks/netraScore";
import { productAssets } from "@/mocks/productAssets";
import type { CompareViewContent, FeatureItem, QuoteCardData, QuotePolicy, QuotesPageContent } from "@/types/quotesPage";

/**
 * Professional Indemnity (E&O) over the D&O Quotes page. Insurers, prices and
 * policy wording are the live flow's (₹25 Lakh, up to ₹1 Cr turnover). Only
 * HDFC ERGO's wording was read; the other insurers borrow it for now.
 */

const COVERAGES: FeatureItem[] = [
  { title: "Professional Services Liability", body: "Full limits." },
  { title: "Breach of Duty", body: "Full limits." },
  { title: "Breach of Confidentiality", body: "Full limits." },
  { title: "Breach of Privacy", body: "Full limits." },
  { title: "Defamation, Libel & Slander", body: "Full limits." },
  { title: "Employee Dishonesty", body: "Full limits." },
  { title: "Legal Representation", body: "Legal representation and investigation costs, up to full limits." },
  { title: "Loss of Documents", body: "Full limits." },
  { title: "Intellectual Property Infringement", body: "Full limits. Patents and trade secrets are left out." },
  { title: "Emergency Costs", body: "Up to 25% of the limit of liability." },
  { title: "Mitigation Costs", body: "Up to 25% of the limit of liability." },
  { title: "Outstanding Fees", body: "Up to 25% of the limit of liability." },
  { title: "Court Attendance Costs", body: "₹20,000 per employee and ₹50,000 per director, up to 50% of the limit in total." },
  { title: "Extended Reporting Period", body: "90 days." },
];

const EXCLUSIONS: FeatureItem[] = [
  { title: "Bodily Injury & Property Damage", body: "Injury to people or damage to property." },
  { title: "Technology Products", body: "Claims about a technology product you sell." },
  { title: "Unauthorised Access", body: "Claims from someone getting into systems without permission." },
  { title: "Cyber", body: "Cyber incidents, which need their own policy." },
  { title: "War & Civil War", body: "Claims arising from war or civil war." },
  { title: "Prior Claims", body: "Claims or circumstances you knew about before the policy began." },
  { title: "Manufacturing", body: "Professional indemnity for manufacturing work." },
  { title: "Critical Operations", body: "Healthcare, automobile, aviation, defence, core banking, oil and gas, marine and construction work." },
  { title: "Cryptocurrency", body: "Claims involving cryptocurrency." },
  { title: "Sanctions", body: "Anything that sanctions laws bar the insurer from paying." },
];

const DEDUCTIBLES: FeatureItem[] = [
  { title: "Claims in India", body: "₹3 Lakh for each loss, paid by you." },
  { title: "Claims Elsewhere", body: "₹5 Lakh for each loss, paid by you." },
];

const TERRITORY: FeatureItem[] = [
  { title: "Territory", body: "Worldwide." },
  { title: "Jurisdiction", body: "Worldwide." },
];

const policy: QuotePolicy = {
  top: ["Employee Dishonesty", "Emergency Costs", "Legal Representation", "Loss of Documents"],
  overview: [
    { title: "Who It's For", body: "Businesses and professionals whose advice or work a client can claim against." },
    { title: "What It Pays", body: "Defence costs and compensation when a client says your work caused them a financial loss." },
  ],
  coverages: COVERAGES,
  exclusions: EXCLUSIONS,
  compare: { deductible: "₹3 Lakh in India" },
};

const quote = (insurer: string, logo: string, extra: Partial<QuoteCardData>): QuoteCardData => ({
  insurer,
  logoSrc: `/Insurance.Comp/${logo}.webp`,
  sumInsured: "₹25 Lakh",
  territory: "worldwide",
  comparable: !!extra.price,
  ...(extra.price ? { coverages: policy.top } : {}),
  policy,
  ...extra,
});

const QUOTES: QuoteCardData[] = [
  quote("HDFC ERGO General Insurance", "HDFC", { immediate: true, price: "₹10,000" }),
  quote("Generali Central Insurance", "Generali", { immediate: true, price: "₹10,000" }),
  quote("IFFCO Tokio General Insurance", "IFFCO", { price: "₹10,000" }),
  quote("The New India Assurance Co. Ltd.", "New.India", { price: "₹10,000" }),
  quote("Bajaj General Insurance", "Bajaj", { price: "₹15,000" }),
  quote("SBI General Insurance", "SBI", { detailsUnavailable: true }),
];

const SCORE_A: CaseScore = {
  coverages: [
    { title: "Client Contract Claims", body: "A client says your work broke the terms you agreed." },
    { title: "Campaign IP Infringement", body: "Claims that your work used someone else's mark or design." },
    { title: "Data Breach Defence", body: "Client or customer data lost or exposed." },
    { title: "Lost Documents", body: "Replacing client papers or files that go missing." },
    { title: "Sub-Contractor Errors", body: "Mistakes by people you hire to do the work." },
    { title: "Defence Costs Advance", body: "Lawyers' bills paid before the case ends." },
  ],
  exclusions: [
    { title: "Fraud & Dishonesty", body: "Only deliberate fraud a court has found." },
    { title: "Unpaid Fees", body: "Arguments over your own bill, nothing wider." },
    { title: "Known Disputes", body: "Only disputes you knew about before cover." },
    { title: "Contract Penalties", body: "Agreed penalties only, not the client's real loss." },
    { title: "Bodily Injury", body: "Physical injury only." },
  ],
  met: {
    "HDFC ERGO General Insurance": { coverages: [1, 2, 3, 5], exclusions: [1, 2, 3, 4] },
    "Generali Central Insurance": { coverages: [1, 3, 4], exclusions: [1, 2, 4] },
    "IFFCO Tokio General Insurance": { coverages: [2, 5], exclusions: [1, 3, 5] },
    "The New India Assurance Co. Ltd.": { coverages: [1, 6], exclusions: [1, 2] },
    "Bajaj General Insurance": { coverages: [3], exclusions: [1] },
  },
  gold: { insurer: "HDFC ERGO General Insurance", logo: "HDFC", price: "\u20b98,500" },
};

const SCORE_B: CaseScore = {
  coverages: [
    { title: "Design IP Defence", body: "Claims that a design copies someone else's." },
    { title: "Client Contract Claims", body: "A client says your work broke the terms you agreed." },
    { title: "Designated Partner Cover", body: "The LLP's designated partners, by name." },
    { title: "Defamation Claims", body: "Something you published harms a reputation." },
    { title: "Vendor & Karigar Errors", body: "Mistakes by workshops you hire." },
    { title: "Defence Costs Advance", body: "Lawyers' bills paid before the case ends." },
  ],
  exclusions: [
    { title: "Fraud & Dishonesty", body: "Only deliberate fraud a court has found." },
    { title: "Counterfeit Goods", body: "Only goods knowingly copied." },
    { title: "Unpaid Fees", body: "Arguments over your own bill, nothing wider." },
    { title: "Partner vs Partner", body: "Disputes between the partners." },
    { title: "Known Disputes", body: "Only disputes you knew about before cover." },
  ],
  met: {
    "HDFC ERGO General Insurance": { coverages: [1, 2, 4, 6], exclusions: [1, 2, 4] },
    "Generali Central Insurance": { coverages: [1, 3, 5], exclusions: [1, 3, 4, 5] },
    "IFFCO Tokio General Insurance": { coverages: [2, 4], exclusions: [1, 2] },
    "The New India Assurance Co. Ltd.": { coverages: [1], exclusions: [1, 3] },
    "Bajaj General Insurance": { coverages: [5], exclusions: [2] },
  },
  gold: { insurer: "Generali Central Insurance", logo: "Generali", price: "\u20b99,000" },
};

const COMPARE_SECTIONS: CompareViewContent["sections"] = [
  {
    key: "facts",
    tab: "covered",
    title: "Key Facts",
    tone: "info",
    rows: [
      { key: "premium", title: "Price", body: "The yearly price.", source: "premium" },
      { key: "sumInsured", title: "Limit of Liability", body: "The most the policy pays.", source: "sumInsured" },
      { key: "territory", title: "Territory", body: "Where claims are covered.", source: "territory" },
      { key: "top", title: "Top Coverages", body: "The coverages this quote leads with.", source: "top" },
      { key: "purchase", title: "How You Buy", body: "Whether the policy is issued online or after a check." },
      { key: "deductible", title: "Deductible", body: "What you pay on each loss before the insurer does." },
    ],
  },
];

const PATCH: DeepPartial<QuotesPageContent> = {
  chat: {
    suggestions: ["Which quote has the lowest price?", "Which quotes can I buy right now?", "Compare HDFC ERGO and Generali", "What does HDFC ERGO not cover?"],
    suggestionsScored: ["What are my key coverages?", "What are my key exclusions?", "Does HDFC ERGO have all my key exclusions?", "Which of my key coverages does New India have?"],
    replies: {
      needs: "For {company}{about}, Professional Indemnity pays when a client says your work or advice caused them a loss. At its core: defence costs, compensation, and claims over data, documents or confidentiality. All {count} quotes are for {sum} of cover.",
      whatIsDo: "Professional Indemnity insurance pays legal costs and compensation when a client says your work or advice caused them a loss.",
      whatIsTerms: ["what is professional", "what's professional", "professional indemnity", "e&o", "errors and omissions", "errors & omissions", "what is pi"],
      claimsBasis: "All of these are claims made: they pay for claims first made against you while the policy is active.",
    },
  },
  feed: {
    // No E&O checkout yet: every quote goes through Request a Quote.
    checkoutHref: "",
    availableLabel: "{count} Professional Indemnity Insurance Quotes",
    sumInsuredLabel: "Limit of Liability",
    breadcrumb: [
      { label: "HOME", href: "/professional-indemnity-insurance" },
      { label: "PROFESSIONAL INDEMNITY INSURANCE", href: "/professional-indemnity-insurance" },
      { label: "LIVE QUOTES" },
    ],
    compareView: { sections: COMPARE_SECTIONS },
    featuresDrawer: {
      productName: "Professional Indemnity\nInsurance",
      territoryItems: { worldwide: TERRITORY, india: TERRITORY },
      tabs: [
        { key: "overview", label: "Overview", tone: "info", items: policy.overview },
        { key: "coverages", label: "Coverages/Extensions", tone: "covered", items: COVERAGES },
        { key: "exclusions", label: "Exclusions", tone: "excluded", items: EXCLUSIONS },
        { key: "deductibles", label: "Deductibles", tone: "info", items: DEDUCTIBLES },
        { key: "territory", label: "Territory & Jurisdiction", tone: "info", items: TERRITORY },
      ],
    },
    // Mock prices are for ₹25 Lakh at up to ₹1 Cr turnover, as the live page.
    pricing: {
      referenceCrore: 0.25,
      coverExponent: 0.8,
      turnoverFactors: {
        "Up to ₹1 Cr": 1,
        "₹1 Cr to ₹5 Cr": 1.15,
        "₹5 Cr to ₹50 Cr": 1.3,
        "₹50 Cr to ₹100 Cr": 1.5,
        "₹100 Cr to ₹250 Cr": 1.7,
        "₹250 Cr to ₹500 Cr": 2,
        "₹500 Cr to ₹700 Cr": 2.4,
        "₹700 Cr and Above": 2.8,
      },
      roundTo: 100,
    },
  },
};

/* Your Details: the customer, then the onboarding answers (by flow key). */
const ROWS: QuotesPageContent["detailsPanel"]["rows"] = [
  { label: "Full Name", value: "Ashlen Singh", key: "fullName" },
  { label: "Phone Number", value: "9830315312", key: "phone", prefix: "+91" },
  { label: "Email Address", value: "cdo@studio2rs.in", key: "email" },
  { label: "Nature of Services", value: "Medium (IT Consulting, Engineering)", key: "services" },
  { label: "Top Client Revenue %", value: "25", key: "topClient" },
  { label: "Contractual Liability", value: "Most Contracts Capped", key: "contracts" },
  { label: "Prior Claims", value: "No Prior Claims", key: "priorClaims" },
  { label: "Type of Business", value: "Technology, IT & Digital Businesses", key: "businessType" },
  { label: "Other Type of Business", value: "Retail & Wholesale", key: "otherType", optional: true, showIf: { key: "businessType", equals: "Others" } },
  { label: "Company's Annual Turnover", value: "Up to ₹1 Cr", key: "turnover" },
  { label: "Nature of Your Company", value: "Limited Liability Partnership (LLP)", key: "nature" },
  { label: "Existing Professional Indemnity Policy", value: "No", key: "existingPolicy" },
  { label: "Current Insurance Company", value: "Other", key: "currentInsurer", optional: true, showIf: { key: "existingPolicy", equals: "Yes" } },
  { label: "Claims in Last 5 Years", value: "No", key: "claims5y" },
  { label: "Coverage", value: "₹25 Lakh", key: "coverage" },
];

const REQUEST_FIELDS: NonNullable<QuotesPageContent["feed"]["quoteRequestDrawer"]>["fields"] = [
  { key: "incorporatedOn", label: "Date of Incorporation", mandatory: true, control: "text", status: "empty", placeholder: "DD/MM/YYYY", inputMode: "numeric", maxLength: 10 },
  { key: "operations", label: "Countries of Operation", mandatory: true, control: "select", status: "empty", placeholder: "Select", options: ["India Only", "India + 1 to 3 Countries", "India + 4 or More Countries"] },
  { key: "employees", label: "Number of Employees", mandatory: true, control: "select", status: "empty", placeholder: "Select", options: ["1 to 10", "11 to 50", "51 to 200", "201 to 500", "More Than 500"] },
];

/* The same questions as NetraBot asks them in the drawer's chat. */
const REQUEST_STEPS = REQUEST_FIELDS.map(({ key, options }, i) => ({
  key,
  question: ["When was your company incorporated?", "Which countries do you operate in?", "How many employees do you have?"][i],
  ...(options ? { answer: "choice" as const, options } : { answer: "date" as const, placeholder: "DD/MM/YYYY" }),
}));

export const eoQuotesPageOverlay: ContentOverlay<QuotesPageContent> = (base) => {
  const named = deepMerge<QuotesPageContent>(replaceExact(base, {
    ...productAssets("eo"),
    "What does D&O insurance do?": "What does Professional Indemnity do?",
    "It pays the legal costs when a business decision is challenged.": "It pays when a client says your work caused them a loss.",
    "Everyone who runs {company}: partners, directors and managers.": "{company}, its partners and its staff.",
  }), PATCH);
  return {
    ...named,
    detailsPanel: { ...named.detailsPanel, rows: ROWS },
    feed: {
      ...named.feed,
      quotes: QUOTES,
      quotesByCase: { A: QUOTES, B: QUOTES },
      ...netraScore(base, policy, SCORE_A, SCORE_B),
      quoteRequestDrawer: named.feed.quoteRequestDrawer && {
        ...named.feed.quoteRequestDrawer,
        fields: REQUEST_FIELDS,
        chat: named.feed.quoteRequestDrawer.chat && { ...named.feed.quoteRequestDrawer.chat, steps: REQUEST_STEPS },
      },
    },
  };
};
