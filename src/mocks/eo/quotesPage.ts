import { deepMerge, replaceExact, type ContentOverlay, type DeepPartial } from "@/lib/overlay";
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
  header: { ctaLabel: "Mail Quotes" },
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
  { key: "employees", label: "Number of Employees", mandatory: true, control: "text", status: "empty", inputMode: "numeric", maxLength: 6 },
];

export const eoQuotesPageOverlay: ContentOverlay<QuotesPageContent> = (base) => {
  const named = deepMerge<QuotesPageContent>(replaceExact(base, productAssets("eo")), PATCH);
  return {
    ...named,
    detailsPanel: { ...named.detailsPanel, rows: ROWS },
    feed: {
      ...named.feed,
      quotes: QUOTES,
      quotesByCase: undefined,
      riskFitByCase: undefined,
      // No NetraBot chat on E&O yet: Request a Quote asks with the fields
      // (the onboarding already has the risk answers).
      quoteRequestDrawer: named.feed.quoteRequestDrawer && { ...named.feed.quoteRequestDrawer, chat: undefined, fields: REQUEST_FIELDS },
    },
  };
};
