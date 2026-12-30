import type { ProductPageContent, QuoteModalField } from "@netra/types/productPage";
import { netraImage, LOGOTYPE_SRC } from "@netra/lib/images";
import { mockLoginContent } from "./login";

const COMPANY_TYPE_OPTIONS = [
  "Private Limited Company",
  "Public Listed Company",
  "Limited Liability Partnership",
  "Partnership Firm",
  "Sole Proprietorship",
];
const BUSINESS_OPTIONS = [
  "Retail & Wholesale",
  "IT & Digital Businesses",
  "Manufacturing",
  "Professional Services",
  "Hospitality",
  "Unclassified / Miscellaneous",
];
const TURNOVER_OPTIONS = [
  "Up to ₹1 Cr",
  "₹1 Cr to ₹5 Cr",
  "₹5 Cr to ₹50 Cr",
  "₹50 Cr to ₹250 Cr",
  "₹250 Cr to ₹500 Cr",
  "₹500 Cr to ₹700 Cr",
  "₹700 Cr and Above",
];
const COVERAGE_OPTIONS = [
  "₹25 Lakh", "₹50 Lakh", "₹1 Cr", "₹2 Cr", "₹3 Cr", "₹4 Cr", "₹5 Cr", "₹7.5 Cr", "₹8 Cr", "₹9 Cr",
  "₹10 Cr", "₹12 Cr", "₹15 Cr", "₹16 Cr", "₹18 Cr", "₹20 Cr", "₹21 Cr", "₹24 Cr", "₹25 Cr",
];
// Up to ₹10 Cr is within the insurers' delegated underwriting authority, so it
// can be bought immediately; anything higher needs insurer approval first.
const IMMEDIATE_UP_TO = COVERAGE_OPTIONS.indexOf("₹10 Cr") + 1;
const COVERAGE_GROUPS = [
  { label: "Immediate Purchase", options: COVERAGE_OPTIONS.slice(0, IMMEDIATE_UP_TO), tone: "immediate" as const },
  { label: "Other Options", options: COVERAGE_OPTIONS.slice(IMMEDIATE_UP_TO) },
];

const SUM_INSURED_LABEL = "Sum Insured";
const SUM_INSURED_TOOLTIP =
  "\"Sum insured\" represents the absolute financial ceiling that an insurance company will pay out in the event of a valid claim.";

/* The onboarding form's field copy, one list per step. */
const PROFILE_FIELDS: QuoteModalField[] = [
  { key: "name", label: "Company Name", mandatory: true, control: "text" },
  { key: "fullName", label: "Your Full Name", mandatory: true, control: "text", placeholder: "Enter Full Name" },
  { key: "phone", label: "Your Phone Number", mandatory: true, control: "text", prefix: "+91", placeholder: "0000 000 000", inputMode: "tel", validate: "phone" },
  { key: "email", label: "Your Email Address", mandatory: true, control: "text", placeholder: "Enter Email Address", inputMode: "email", validate: "email" },
];
const BUSINESS_FIELDS: QuoteModalField[] = [
  { key: "type", label: "Company Type", mandatory: true, control: "select", placeholder: "Select Company Type", options: COMPANY_TYPE_OPTIONS },
  { key: "business", label: "Type of Business", mandatory: true, control: "select", placeholder: "Select Type of Business", options: BUSINESS_OPTIONS },
  { key: "turnover", label: "Company's Annual Turnover", mandatory: true, control: "select", placeholder: "Select Annual Turnover", options: TURNOVER_OPTIONS },
];
const RISK_FIELDS: QuoteModalField[] = [
  { key: "existingPolicy", label: "Does your business have an existing Directors & Officers policy?", mandatory: true, control: "toggle", options: ["Yes", "No"] },
  { key: "claims5y", label: "Any claims or incidents in the last 5 years?", mandatory: true, control: "toggle", options: ["Yes", "No"] },
  {
    key: "coverage",
    label: SUM_INSURED_LABEL,
    infoTooltip: SUM_INSURED_TOOLTIP,
    mandatory: true,
    control: "select",
    placeholder: "Select Your Sum Insured",
    options: COVERAGE_OPTIONS,
    optionGroups: COVERAGE_GROUPS,
    helpText: "Typical for businesses your size",
    helpTone: "success",
  },
];

/** Mock content for the Directors & Officers Insurance product page. */
export const mockProductPageContent: ProductPageContent = {
  nav: {
    logoSrc: LOGOTYPE_SRC,
    logoAlt: "BimaKavach",
    items: [
      { label: "Policies", hoverLabel: "Products", hasDropdown: true, href: "/" },
      { label: "About Us", hoverLabel: "About Us", href: "/about" },
      { label: "Claims", hoverLabel: "Claims", href: "/claims" },
    ],
    loginLabel: "Login",
    accountLabel: "Account",
    login: { ...mockLoginContent, note: "Verify your phone number so we know it's you." },
  },
  breadcrumbs: [
    { label: "HOME", href: "/" },
    { label: "Directors & Officers Insurance" },
  ],
  tags: [
    { label: "Immediate Purchase", variant: "success", icon: "shoppingBag" },
  ],
  title: "Get [₹10 Cr] Cover at\n[₹10,000/Year].",
  subtitle: "Protects executives when business decisions lead to lawsuits",
  stats: [
    { value: "4,500", label: "Companies Covered" },
    { value: "80%", label: "Claims Settled in 40 Days" },
    { value: "98%", label: "Client Retention" },
  ],
  media: {
    videoSources: [{ src: netraImage("media/media-do.webm"), type: "video/webm" }],
    stillSrc: netraImage("media/media-do.webp"),
    stillAlt: "Dithered halftone artwork for Directors & Officers insurance",
  },
  leadForm: {
    promoBadge: "New",
    promoLabel: "Personalise my quote with BimaNetra",
    promoLinkLabel: "Know More",
    // Placeholder copy; marketing will supply the final version.
    knowMore: {
      title: "What Is BimaNetra?",
      intro:
        "BimaNetra is the research assistant behind your quote. It reads public records about your company, so you answer fewer questions and get a price that fits your business.",
      points: [
        { title: "Looks Up Your Company", body: "Company type, PAN and registration details from sources like the MCA registry and the GST network." },
        { title: "Reads Your Risk", body: "News, court records and filings that shape what {cover} should cost you." },
        { title: "Fills In the Form for You", body: "Everything it finds is filled in for you to check. You can change any of it." },
      ],
      closeLabel: "Close",
    },
    // The default start (lead flow, Figma 2074:22728): the full name and number.
    leadFlow: {
      namePlaceholder: "Enter Full Name",
      nameTooltip: "The name we'll put on your quotes and your policy.",
      nameError: "Enter your full name",
      phonePrefix: "+91",
      phonePlaceholder: "0000 000 000",
      phoneTooltip: "The number we'll use for your quotes and your policy.",
      phoneError: "Enter your 10-digit phone number",
    },
    // The lead flow's company popup (Figma 2074:26812).
    companyPopup: {
      backLabel: "Back",
      closeLabel: "Close",
      continueLabel: "Continue",
      newCustomer: {
        title: "Continue",
        companyLabel: "Enter Your Legal Company Name",
        companyPlaceholder: "Your company's legal name",
        companyTooltip: "To verify you're running a registered business, we need the legal entity name registered against your PAN.",
        emptyError: "Enter your company's legal name to get your quote",
      },
      returning: {
        title: "Welcome Back",
        companyLabel: "Select Your Company",
        companyPlaceholder: "Select your company",
        companyTooltip: "The companies on your BimaKavach account.",
        addLabel: "Add a New Company",
      },
    },
    // The company-first start, for products that still use it.
    companyFlow: {
      placeholder: "Start with your company's legal name",
      tooltip: "To verify you're running a registered business, we need the legal entity name registered against your PAN.",
      emptyError: "Enter your company's legal name to get your quote",
    },
    // Company type-ahead; matches come from the MCA registry search after 4 characters.
    companySearch: {
      noResultLabel: "No result for “{query}”.",
      notListedLabel: "Not listed?",
      searchingLabel: "Searching MCA records…",
      newCompanyLabel: "Enter a new company?",
      recordsLabel: "MCA Records",
      registeredLabel: "Registered as:",
      minChars: 4,
    },
    ctaLabel: "Get Quotes",
    ctaMeta: "in 2 Minutes",
    providersHeading: "Policy Provided by",
  },
  quoteModal: {
    mcaNameHelp: "Retrieved legal company name from MCA.",
    // Products the underwriting engine doesn't cover yet: the same panel as a plain guide
    // (no scan, nothing claimed to be researched).
    engineGuide: {
      messageTemplate: "BimaNetra will guide you through a few questions to get quotes for {company}",
      headingLabels: ["Getting Started", "Your Business", "Your Risk"],
      progressLabel: "Your Progress",
      scan: { note: "", doneTitle: "", doneNote: "" },
      tasks: [
        { activeLabel: "Your Profile", doneLabel: "Profile Confirmed", hasSearch: false },
        { activeLabel: "Tell Us About Your Business", doneLabel: "Business Confirmed", hasSearch: false },
        { activeLabel: "Tell Us About Your Risk", doneLabel: "Risk Confirmed", hasSearch: false },
      ],
    },
    // The lead flow asks the email on Risk, just before the sum insured; the customer types it.
    emailOnRisk: {
      label: "Your Email Address",
      placeholder: "Enter Email Address",
      help: "Your email address helps us give you the best experience",
      error: "Enter a valid email address",
    },
    stepperLabels: ["Profile", "Business", "Risk"],
    ctaLabel: "Get Instant Quotes",
    continueLabel: "Confirm and Continue",
    submitBlocked: {
      researching: "BimaNetra is still filling this step",
      fields: "Fill in the required fields first",
    },
    validationMessages: {
      phone: "Enter a 10-digit mobile number",
      email: "Enter a valid email address",
      pan: "PAN numbers look like ABCDE1234F",
    },
    // Left-panel tasks, one per form step (same order).
    engine: {
      messageTemplate: "BimaNetra is running 3 tasks to personalise your quote for {company}",
      headingLabels: ["Getting Started", "Assessing Business", "Assessing Risk"],
      progressLabel: "Researching",
      scan: {
        note: "This will just take a few moments",
        doneTitle: "Research complete",
        doneNote: "Review the details, then confirm",
      },
      tasks: [
        { activeLabel: "Assessing Profile", readyLabel: "Ready to Confirm Profile", waitingLabel: "Enter your Profile Details", doneLabel: "Profile Confirmed", hasSearch: false },
        {
          activeLabel: "Assessing Business",
          waitingLabel: "Business Assessed. Waiting for Confirmation",
          unassessedLabel: "Please Fill in Your Business Details",
          doneLabel: "Business Secured",
          hasSearch: true,
          scanLines: ["Probing MCA Data", "Reading Director History", "Studying Company Financials"],
        },
        {
          activeLabel: "Assessing Risk",
          waitingLabel: "Risk Assessed. Waiting for Confirmation",
          unassessedLabel: "Please Fill in Your Risk Details",
          doneLabel: "Risk Insured",
          hasSearch: true,
          scanLines: ["Assessing Business", "Understanding Risk", "Calculating Sum Insured"],
        },
      ],
    },
    steps: [
      { key: "profile", title: "Profile", fields: PROFILE_FIELDS },
      { key: "business", title: "Business", fields: BUSINESS_FIELDS },
      {
        key: "insurance",
        title: "Risk",
        fields: RISK_FIELDS,
        personalize: { pendingLabel: "Your sum insured is being personalised", doneLabel: "Your sum insured is personalised!", skipLabel: "Skip" },
      },
    ],
  },
  tickerPhrases: ["quotes in minutes", "coverage in minutes"],
  flourishSrc: netraImage("media/products/do.webp"),
  focusHero: {
    eyebrow: "Directors & Officers Insurance",
    plpIconSrc: netraImage("media/plp-icon.svg"),
    // Starting yearly premium per cover (mock numbers).
    coverOptions: [
      { cover: "₹10 Lakh", price: "₹2,000" },
      { cover: "₹25 Lakh", price: "₹3,000" },
      { cover: "₹50 Lakh", price: "₹3,800" },
      { cover: "₹1 Cr", price: "₹4,500" },
      { cover: "₹2 Cr", price: "₹5,500" },
      { cover: "₹5 Cr", price: "₹6,800" },
      { cover: "₹10 Cr", price: "₹10,000" },
      { cover: "₹25 Cr", price: "₹14,000" },
      { cover: "₹50 Cr", price: "₹22,000" },
      { cover: "₹100 Cr", price: "₹38,000" },
    ],
    defaultCover: "₹10 Cr",
    coverSuffix: "Cover",
    priceTemplate: "Get [{cover}] Cover at [{price}/Year].",
    coverPickerLabel: "Choose Your Cover Amount",
    hideCover: true,
    coveredIconSrc: netraImage("media/coverage-check.svg"),
    coveredChips: [
      "Covers legal & defence costs",
      "Covers settlements & damages",
      "Covers regulatory investigations",
      "Protects directors’ personal assets",
      "Covers employee lawsuits",
      "Covers shareholder claims",
    ],
    privacyLine: "We use your company name to look up public records, so we can assess your risk better.",
  },
};
