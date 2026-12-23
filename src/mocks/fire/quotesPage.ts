import { deepMerge, replaceExact, type ContentOverlay, type DeepPartial } from "@/lib/overlay";
import { FIRE_CASE_G_CUSTOMER } from "./caseGCustomer";
import { productAssets } from "@/mocks/productAssets";
import type { CompareViewContent, FeatureItem, QuoteCardData, QuotePolicy, QuotesPageContent } from "@/types/quotesPage";

/**
 * Fire over the D&O Quotes page (src/mocks/quotesPage.ts). The live flow
 * shows two quotes: HDFC ERGO, bought online, and Bajaj, on request.
 */

const COVERAGES: FeatureItem[] = [
  { title: "Fire & Lightning", body: "Damage to the insured property from fire or a lightning strike." },
  { title: "Explosion & Implosion", body: "Damage from a blast or a sudden collapse inwards." },
  { title: "Storm & Flood", body: "Damage from storms, cyclones, floods and waterlogging." },
  { title: "Earthquake", body: "Damage from an earthquake, including any fire that follows." },
  { title: "Riot & Malicious Damage", body: "Damage caused by riots, strikes or deliberate vandalism." },
  { title: "Theft After an Insured Event", body: "Goods stolen in the days after a covered fire or other damage." },
];

const EXCLUSIONS: FeatureItem[] = [
  { title: "Wilful Damage", body: "Damage you cause on purpose, or allow to happen." },
  { title: "War & Nuclear", body: "Damage from war, invasion, nuclear material or radiation." },
  { title: "Pollution", body: "Pollution or contamination not caused by an insured event." },
  { title: "Cash & Valuables", body: "Money, bullion, documents and works of art, unless declared." },
];

const policy = (suited: string): QuotePolicy => ({
  top: ["Fire & Lightning", "Storm & Flood", "Earthquake", "Riot & Malicious Damage"],
  overview: [
    { title: "Suited To", body: suited },
    { title: "Claims Support", body: "Report the damage and a surveyor visits to assess it." },
  ],
  coverages: COVERAGES,
  exclusions: EXCLUSIONS,
  compare: { reporting: "As soon as possible", basis: "Reinstatement value" },
});

const HDFC: QuoteCardData = {
  insurer: "HDFC ERGO General Insurance",
  logoSrc: "/Insurance.Comp/HDFC.webp",
  sumInsured: "₹30,00,000",
  immediate: true,
  price: "₹500",
  comparable: true,
  coverages: policy("").top,
  policy: policy("Small shops, offices and godowns that want a policy issued online."),
};
const BAJAJ: QuoteCardData = {
  insurer: "Bajaj General Insurance",
  logoSrc: "/Insurance.Comp/Bajaj.webp",
  sumInsured: "₹30,00,000",
  comparable: false,
  policy: policy("Businesses that want their property looked at before a price."),
};

const COMPARE_SECTIONS: CompareViewContent["sections"] = [
  {
    key: "facts",
    tab: "covered",
    title: "Key Facts",
    tone: "info",
    rows: [
      { key: "premium", title: "Price", body: "The yearly price.", source: "premium" },
      { key: "sumInsured", title: "Sum Insured", body: "The most the policy pays: the total of the values you gave.", source: "sumInsured" },
      { key: "top", title: "Top Coverages", body: "The coverages this quote leads with.", source: "top" },
      { key: "purchase", title: "How You Buy", body: "Whether the policy is issued online or after a check." },
      { key: "basis", title: "Cover Basis", body: "Reinstatement value: pays to rebuild or replace as new." },
    ],
  },
];

const PATCH: DeepPartial<QuotesPageContent> = {
  header: { ctaLabel: "Mail Quotes" },
  feed: {
    checkoutHref: "/fire-insurance/checkout/primary",
    buyDetails: {
      title: "Just a Few More Details",
      closeLabel: "Close",
      questions: [
        { key: "buildingAge", label: "Building Age", placeholder: "Age in Years", infoTooltip: "How old your building is in years" },
        {
          key: "construction",
          label: "Type of Construction",
          options: ["Pucca", "Kutcha"],
          notes: ["A permanent building of strong materials like bricks, cement and steel", "A structure of natural materials like mud, bamboo or straw"],
        },
        { key: "basements", label: "Does Your Building Have Basements?", options: ["Yes", "No"] },
      ],
      soleProprietor: { label: "Are You a Sole Proprietor?", options: ["Yes", "No"] },
      gstCertificate: undefined,
      continueLabel: "Continue",
    },
    availableLabel: "{count} Fire Insurance Quotes",
    breadcrumb: [
      { label: "HOME", href: "/fire-insurance" },
      { label: "FIRE INSURANCE", href: "/fire-insurance" },
      { label: "LIVE QUOTES" },
    ],
    compareView: { sections: COMPARE_SECTIONS },
    featuresDrawer: {
      productName: "Fire\nInsurance",
      tabs: [
        {
          key: "overview",
          label: "Overview",
          tone: "info",
          items: [
            { title: "What's Insured", body: "The building, its contents and your stock, each for the value you declare." },
            { title: "Sum Insured", body: "The most the policy pays. Under-declaring a value lowers your claim in the same proportion." },
          ],
        },
        { key: "coverages", label: "Coverages/Extensions", tone: "covered", items: COVERAGES },
        { key: "exclusions", label: "Exclusions", tone: "excluded", items: EXCLUSIONS },
      ],
    },
  },
};

/* Your Details: the customer, then the onboarding answers (by flow key).
   Optional rows show only what the flow holds. */
const ROWS: QuotesPageContent["detailsPanel"]["rows"] = [
  { label: "Full Name", value: "Meera Iyer", key: "fullName" },
  { label: "Phone Number", value: "9812045673", key: "phone", prefix: "+91" },
  { label: "Email Address", value: "accounts@iyertraders.in", key: "email" },
  { label: "Type of Property", value: "Office premises", key: "propertyType" },
  { label: "Own or Rent", value: "Owner", key: "ownership" },
  { label: "Building Value", value: "20,00,000", key: "buildingValue", unit: "₹", optional: true, showIf: { key: "ownership", equals: "Owner" } },
  { label: "Content Value", value: "5,00,000", key: "contentValue", unit: "₹", optional: true },
  { label: "Stock Value", value: "5,00,000", key: "stockValue", unit: "₹", optional: true },
  { label: "District", value: "Bengaluru", key: "district" },
  { label: "Pincode", value: "560102", key: "pincode" },
  { label: "Claims in Last 3 Years", value: "No", key: "claims" },
];

export const fireQuotesPageOverlay: ContentOverlay<QuotesPageContent> = (base) => {
  const named = deepMerge<QuotesPageContent>(replaceExact(base, { ...FIRE_CASE_G_CUSTOMER, ...productAssets("fire") }), PATCH);
  return {
    ...named,
    detailsPanel: { ...named.detailsPanel, rows: ROWS },
    feed: {
      ...named.feed,
      quotes: [HDFC, BAJAJ],
      quotesByCase: undefined,
      // No personalised quote without Netra.
      quoteRequestDrawer: named.feed.quoteRequestDrawer && { ...named.feed.quoteRequestDrawer, chat: undefined },
    },
  };
};
