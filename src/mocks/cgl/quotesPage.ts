import { deepMerge, replaceExact, type ContentOverlay, type DeepPartial } from "@/lib/overlay";
import { productAssets } from "@/mocks/productAssets";
import type { CompareViewContent, FeatureItem, QuoteCardData, QuotePolicy, QuotesPageContent } from "@/types/quotesPage";

/**
 * Commercial General Liability (CGL) over the D&O Quotes page. PLACEHOLDER
 * quotes: the live flow hides them behind an OTP, so the insurers, prices and
 * policy wording here are stand-ins around the landing page's "₹25 Lakh from
 * ₹3,000 a year". Replace them with the live ones once read.
 */

const COVERAGES: FeatureItem[] = [
  { title: "Third-Party Bodily Injury", body: "Injury to people who aren't your employees." },
  { title: "Third-Party Property Damage", body: "Damage to property that belongs to others." },
  { title: "Legal Defence Costs", body: "The cost of defending a claim." },
  { title: "Medical Payments", body: "Medical costs after an accident." },
  { title: "Personal & Advertising Injury", body: "Claims such as defamation in your advertising." },
];

const EXCLUSIONS: FeatureItem[] = [
  { title: "Employee Injury", body: "Injury to your own staff, which needs Workmen's Compensation." },
  { title: "Professional Advice", body: "Losses from advice, which need Professional Indemnity." },
  { title: "Product Liability", body: "Harm caused by your product, unless you add that cover." },
  { title: "Deliberate Acts", body: "Damage done on purpose." },
  { title: "War & Civil War", body: "Claims arising from war or civil war." },
];

const DEDUCTIBLES: FeatureItem[] = [{ title: "Deductible", body: "Set by the insurer in your quote." }];

const TERRITORY: FeatureItem[] = [
  { title: "Territory", body: "India." },
  { title: "Jurisdiction", body: "India." },
];

const policy: QuotePolicy = {
  top: ["Third-Party Bodily Injury", "Third-Party Property Damage", "Legal Defence Costs", "Medical Payments"],
  overview: [
    { title: "Who It's For", body: "Businesses whose premises or operations other people come into contact with." },
    { title: "What It Pays", body: "Defence costs and compensation when your operations injure someone or damage their property." },
  ],
  coverages: COVERAGES,
  exclusions: EXCLUSIONS,
  compare: { deductible: "As quoted" },
};

const quote = (insurer: string, logo: string, extra: Partial<QuoteCardData>): QuoteCardData => ({
  insurer,
  logoSrc: `/Insurance.Comp/${logo}.webp`,
  sumInsured: "₹25 Lakh",
  territory: "india",
  comparable: !!extra.price,
  ...(extra.price ? { coverages: policy.top } : {}),
  policy,
  ...extra,
});

const QUOTES: QuoteCardData[] = [
  quote("Bajaj General Insurance", "Bajaj", { immediate: true, price: "₹3,000" }),
  quote("ICICI Lombard General Insurance", "ICICI", { immediate: true, price: "₹3,400" }),
  quote("HDFC ERGO General Insurance", "HDFC", { price: "₹3,800" }),
  quote("The New India Assurance Co. Ltd.", "New.India", { price: "₹4,200" }),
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
    // No CGL checkout yet: every quote goes through Request a Quote.
    checkoutHref: "",
    availableLabel: "{count} General Liability Insurance Quotes",
    sumInsuredLabel: "Limit of Liability",
    breadcrumb: [
      { label: "HOME", href: "/general-liability-insurance" },
      { label: "COMMERCIAL GENERAL LIABILITY INSURANCE", href: "/general-liability-insurance" },
      { label: "LIVE QUOTES" },
    ],
    compareView: { sections: COMPARE_SECTIONS },
    featuresDrawer: {
      productName: "General Liability\nInsurance",
      territoryItems: { worldwide: TERRITORY, india: TERRITORY },
      tabs: [
        { key: "overview", label: "Overview", tone: "info", items: policy.overview },
        { key: "coverages", label: "Coverages/Extensions", tone: "covered", items: COVERAGES },
        { key: "exclusions", label: "Exclusions", tone: "excluded", items: EXCLUSIONS },
        { key: "deductibles", label: "Deductibles", tone: "info", items: DEDUCTIBLES },
        { key: "territory", label: "Territory & Jurisdiction", tone: "info", items: TERRITORY },
      ],
    },
    // Placeholder prices are for ₹25 Lakh at up to ₹1 Cr turnover.
    pricing: {
      referenceCrore: 0.25,
      coverExponent: 0.8,
      turnoverFactors: {
        "Up to ₹1 Cr": 1,
        "₹1 Cr to ₹5 Cr": 1.15,
        "₹5 Cr to ₹50 Cr": 1.3,
        "₹50 Cr to ₹250 Cr": 1.6,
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
  { label: "Premises Type", value: "Office With Limited Visitors", key: "premises" },
  { label: "Number of Locations", value: "1", key: "locations" },
  { label: "Safety Compliance", value: "All Compliances in Place", key: "safety" },
  { label: "Without a Factory Act Licence", value: "No", key: "noFactoryLicence" },
  { label: "Prior Claims", value: "No Prior Claims", key: "priorClaims" },
  { label: "3+ Bodily Injury Claims in 2 Years", value: "No", key: "injuryClaims" },
  { label: "Type of Business", value: "IT/ITes", key: "businessType" },
  { label: "Other Type of Business", value: "Retail & Wholesale", key: "otherType", optional: true, showIf: { key: "businessType", equals: "Others" } },
  { label: "Company's Annual Turnover", value: "Up to ₹1 Cr", key: "turnover" },
  { label: "Nature of Your Company", value: "Limited Liability Partnership (LLP)", key: "nature" },
  { label: "Existing General Liability Policy", value: "No", key: "existingPolicy" },
  { label: "Current Insurance Company", value: "Other", key: "currentInsurer", optional: true, showIf: { key: "existingPolicy", equals: "Yes" } },
  { label: "Product Liability Cover", value: "No", key: "productCover" },
  { label: "Coverage", value: "₹25 Lakh", key: "coverage" },
];

const REQUEST_FIELDS: NonNullable<QuotesPageContent["feed"]["quoteRequestDrawer"]>["fields"] = [
  { key: "incorporatedOn", label: "Date of Incorporation", mandatory: true, control: "text", status: "empty", placeholder: "DD/MM/YYYY", inputMode: "numeric", maxLength: 10 },
  { key: "operations", label: "Countries of Operation", mandatory: true, control: "select", status: "empty", placeholder: "Select", options: ["India Only", "India + 1 to 3 Countries", "India + 4 or More Countries"] },
  { key: "employees", label: "Number of Employees", mandatory: true, control: "text", status: "empty", inputMode: "numeric", maxLength: 6 },
];

export const cglQuotesPageOverlay: ContentOverlay<QuotesPageContent> = (base) => {
  const named = deepMerge<QuotesPageContent>(replaceExact(base, productAssets("cgl")), PATCH);
  return {
    ...named,
    detailsPanel: { ...named.detailsPanel, rows: ROWS },
    feed: {
      ...named.feed,
      quotes: QUOTES,
      quotesByCase: undefined,
      riskFitByCase: undefined,
      // No NetraBot chat on CGL yet: Request a Quote asks with the fields
      // (the onboarding already has the risk answers).
      quoteRequestDrawer: named.feed.quoteRequestDrawer && { ...named.feed.quoteRequestDrawer, chat: undefined, fields: REQUEST_FIELDS },
    },
  };
};
