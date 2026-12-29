import { CGL_OTHER_TYPES } from "@/mocks/cgl/options";
import { declared, found, INSURERS, netraProductOverlay, select, yesNo, type Answers } from "@/mocks/netraFlow";
import type { QuoteModalField } from "@/types/productPage";

/** Commercial General Liability (CGL) over the D&O product page (see netraFlow.ts). */

const PREMISES = ["Office Only, No Public Access", "Office With Limited Visitors", "Retail/Commercial, Moderate Footfall", "Factory/Warehouse With Contractors", "High-Footfall Public Premises"];
const SAFETY = ["All Compliances in Place", "Minor Gaps", "1 Major Gap", "Multiple Major Gaps"];
const PRIOR_CLAIMS = ["No Prior Claims", "1 Claim More Than 3 Years Ago", "1 Claim in the Last 3 Years", "2+ Claims", "Fatal Accident Pending"];

const BUSINESS_TYPES = ["Agritech", "FMCG/Food Processing", "Hospitality & Entertainment - Hotel/Resort Management", "HR Consulting, HRtech & Staffing", "IT/ITes", "Others"];
const COVERAGE = ["₹25 Lakh", "₹50 Lakh", "₹1 Cr", "₹2 Cr", "₹3 Cr", "₹4 Cr", "₹5 Cr", "₹7.5 Cr", "₹8 Cr", "₹10 Cr", "₹12 Cr", "₹15 Cr", "₹16 Cr", "₹18 Cr", "₹20 Cr", "₹21 Cr", "₹24 Cr", "₹25 Cr"];
const TURNOVER = ["Up to ₹1 Cr", "₹1 Cr to ₹5 Cr", "₹5 Cr to ₹50 Cr", "₹50 Cr to ₹250 Cr", "₹250 Cr to ₹500 Cr", "₹500 Cr to ₹700 Cr", "₹700 Cr and Above"];
const NATURE = ["One Person Company", "Private Limited Company (Pvt. Ltd.)", "Public Limited Company (PLC)", "Limited Liability Partnership (LLP)", "Sole Proprietorship"];

const riskFields = (a: Answers, guess: boolean): QuoteModalField[] => {
  const premises = select("premises", "Premises Type", PREMISES, "Select Your Premises");
  const locations: QuoteModalField = {
    key: "locations", label: "Number of Locations", mandatory: true, control: "text", value: "", placeholder: "e.g. 1",
    inputMode: "numeric", digitsOnly: true, maxLength: 4, status: "empty",
  };
  return [
    found(premises, a.premises, guess),
    found(locations, a.locations, guess),
    declared(select("safety", "Safety Compliance", SAFETY, "Select Your Compliance")),
    yesNo("noFactoryLicence", "Are You Without a Factory Act Licence?"),
    declared(select("priorClaims", "Prior Claims", PRIOR_CLAIMS, "Select Your Claims History")),
    yesNo("injuryClaims", "3 or More Bodily Injury Claims in the Last 2 Years?"),
  ];
};

const businessFields = (a: Answers, guess: boolean): QuoteModalField[] => {
  const type = select("businessType", "Type of Business", BUSINESS_TYPES, "Select Your Type of Business");
  const other: QuoteModalField = { ...select("otherType", "Other Type of Business", CGL_OTHER_TYPES, "Select Your Type of Business"), showIf: { key: "businessType", equals: "Others" } };
  return [
    found(type, a.businessType, guess),
    found(other, a.otherType, guess),
    found(select("turnover", "Company's Annual Turnover", TURNOVER, "Select Annual Turnover"), a.turnover),
    found(select("nature", "Nature of Your Company", NATURE, "Select the Nature"), a.nature),
  ];
};

/** The third step; the lead flow asks the email here, before the cover. */
const coverFields = (a: Answers): QuoteModalField[] => {
  const coverage = select("coverage", "How Much Coverage Do You Need?", COVERAGE, "Select Your Coverage");
  return [
    yesNo("existingPolicy", "Do You Have an Existing Commercial General Liability Policy?"),
    { ...select("currentInsurer", "Current Insurance Company", INSURERS, "Select Your Insurer"), declared: true, showIf: { key: "existingPolicy", equals: "Yes" } },
    yesNo("productCover", "Do You Want Insurance in Case Your Product Causes Harm or Loss?"),
    a.coverage ? { ...found(coverage, a.coverage), helpText: "Typical for businesses your size", helpTone: "success" } : coverage,
  ];
};

const GARMENTS = "Manufacturing Garments / Carpets / Apparels / Mattresses & Pillows";
const FOUND_A: Answers = { premises: PREMISES[3], locations: "12", businessType: "Others", otherType: GARMENTS, turnover: "₹5 Cr to ₹50 Cr", nature: NATURE[1], coverage: "₹1 Cr" };
const FOUND_B: Answers = { premises: PREMISES[2], locations: "4", businessType: "Others", otherType: "Clothing and Textile other than infant wear", nature: NATURE[3], coverage: "₹50 Lakh" };

/** The title-click demo fill; the Yes/No declarations are never filled. */
const DEMO_RISK = { safety: SAFETY[0], priorClaims: PRIOR_CLAIMS[0] };
const DEMO_C_RISK = { ...DEMO_RISK, premises: PREMISES[1], locations: "1" };
const DEMO_C_BUSINESS = { businessType: BUSINESS_TYPES[4], turnover: TURNOVER[0], nature: NATURE[3] };

const EXACT: Record<string, string> = {
  "News, court records and filings that shape what D&O cover should cost you.":
    "News, court records and filings that shape what General Liability cover should cost you.",
  "We're putting together your personalised D&O quotes from our insurers.":
    "We're putting together your General Liability quotes from our insurers.",
};

export const cglProductPageOverlay = netraProductOverlay({
  product: "cgl",
  exact: EXACT,
  page: {
    breadcrumbs: [{ label: "HOME", href: "/general-liability-insurance" }, { label: "Commercial General Liability Insurance" }],
    title: "Get [₹25 Lakh] Cover at\n[₹3,000/Year].",
    subtitle: "Protects businesses when operations cause third-party injury or damage",
    stats: [
      { value: "5,000", label: "Companies Covered" },
      { value: "80%", label: "Claims Settled in 40 Days" },
      { value: "98%", label: "Client Retention" },
    ],
    media: { stillAlt: "Dithered halftone artwork for General Liability insurance" },
    focusHero: {
      eyebrow: "Commercial General Liability Insurance",
      coverOptions: [{ cover: "₹25 Lakh", price: "₹3,000" }],
      defaultCover: "₹25 Lakh",
      coveredChips: [
        "Covers third-party injury",
        "Covers damage to others' property",
        "Covers legal & defence costs",
        "Covers medical costs",
        "Covers personal & advertising injury",
        "Covers compensation to third parties",
      ],
    },
  },
  found: { a: FOUND_A, b: FOUND_B },
  steps: {
    risk: { fields: riskFields, demo: { matched: DEMO_RISK, blank: DEMO_C_RISK } },
    business: { fields: businessFields, demo: { matched: { turnover: "₹5 Cr to ₹50 Cr" }, blank: DEMO_C_BUSINESS } },
    cover: { fields: coverFields, demo: { matched: {}, blank: { coverage: COVERAGE[0] } } },
  },
});
