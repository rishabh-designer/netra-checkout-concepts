import type { ProductPageContent, QuoteCase, QuoteSearchPanel } from "@/types/productPage";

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
// Up to ₹10 Cr sits within the insurers' delegated underwriting authority
// (DUA), so it's bought on the spot; above it goes to the insurer first.
const IMMEDIATE_UP_TO = COVERAGE_OPTIONS.indexOf("₹10 Cr") + 1;
const COVERAGE_GROUPS = [
  { label: "Immediate Purchase", options: COVERAGE_OPTIONS.slice(0, IMMEDIATE_UP_TO), tone: "immediate" as const },
  { label: "Other Options", options: COVERAGE_OPTIONS.slice(IMMEDIATE_UP_TO) },
];

// Sum Insured (was "Required Coverage") — label + info tooltip, shared by all cases.
const SUM_INSURED_LABEL = "Sum Insured";
const SUM_INSURED_TOOLTIP =
  "\"Sum insured\" represents the absolute financial ceiling that an insurance company will pay out in the event of a valid claim.";

const TABS = ["BimaNetra", "All", "Images", "Videos", "News"];

// Shown in the reserved help row under web-guessed (fuzzy) fields.
const FETCH_DISCLAIMER = "Fetched from publicly available sources. BimaNetra can make mistakes.";

/* The left-panel search result persists across steps (same company), so the
   three per-case panels are authored once and reused by both form steps. */
const SEARCH_MATCHED: QuoteSearchPanel = {
  query: "Pepe Jeans Innerfashion Private Limited",
  tabs: TABS,
  body: {
    cinSentence:
      "The Permanent Account Number (PAN) for Pepe Jeans Innerfashion Private Limited is AAJCP5565B.",
    cinHighlight: "AAJCP5565B.",
    detailsHeading: "Company Details",
    details: [
      "Date of Incorporation: June 12, 2019",
      "Registered State: Karnataka, India (Bengaluru)",
      "Company Type: Private Limited Company",
      "Directors: Amit Sharma, Kavita Rao +2",
    ],
    founderTag: "Probe42 · Pepe Je… +1",
    founderTagTip: "Probe42 · Pepe Jeans Innerfashion Pvt Ltd, and MCA Registry",
    detailTips: { 3: "Amit Sharma, Kavita Rao, Rohan Mehta, Priya Nair" },
    footer:
      "BimaNetra can also look up Pepe Jeans Innerfashion's registered address, directors and funding history.",
  },
  sources: [
    { label: "MCA Registry", result: "hit" },
    { label: "GST Network", result: "hit" },
    { label: "Probe42", result: "hit" },
    { label: "News", result: "hit" },
  ],
  verdict: "Verified across {sources} sources · {fields} fields filled",
};

const SEARCH_FUZZY: QuoteSearchPanel = {
  query: "Sabyasachi Calcutta LLP",
  tabs: TABS,
  body: {
    tentative: true,
    cinSentence:
      "MCA filings confirm the PAN for Sabyasachi Calcutta LLP is AATFS4271L; its business classification is still unverified.",
    cinHighlight: "AATFS4271L",
    detailsHeading: "MCA Records",
    details: [
      "Directors (6): Sabyasachi Mukherjee, Sukumar Mukherjee, Ashish Dikshit, Sunny Kumar Jain, Jagdish Bajaj, Sunita Bangard",
      "Incorporated: Feb 2021 (via MCA)",
      "Business: NIC code 99 (unclassified / misc.)",
    ],
    founderTag: "MCA DATA · SABYA…",
    founderTagTip: "MCA data · Sabyasachi Calcutta LLP",
    footer:
      "The PAN is confirmed from MCA filings; company type and line of business are best-effort guesses. Review each field, then tick the box to confirm before continuing.",
  },
  sources: [
    { label: "MCA Registry", result: "hit" },
    { label: "GST Network", result: "partial" },
    { label: "Probe42", result: "partial" },
    { label: "News", result: "miss" },
  ],
  verdict: "Partly verified across {sources} sources · {fields} fields to review",
};

const SEARCH_EMPTY: QuoteSearchPanel = {
  query: "",
  tabs: TABS,
  body: null,
  emptyNote:
    "We couldn't find public records for this company. That's normal for newer businesses - fill in the details below to continue.",
  sources: [
    { label: "MCA Registry", result: "miss" },
    { label: "GST Network", result: "miss" },
    { label: "Probe42", result: "miss" },
    { label: "News", result: "miss" },
  ],
  verdict: "No public records yet · normal for newer businesses",
};

/* Risk step (step 2) — the active task surfaces the "News" tab, so its panels
   read as a live press search on the company rather than the CIN/registry view.
   Each is a realistic MIXED feed: some reassuring coverage, some cautionary,
   some neutral — the kind of signal an underwriter would actually weigh. */
const RISK_NEWS_A: QuoteSearchPanel = {
  query: "Pepe Jeans Innerfashion Private Limited",
  tabs: TABS,
  body: {
    cinSentence:
      "Recent press on Pepe Jeans Innerfashion is mixed: strong FY24 innerwear growth sits alongside a distributor payment dispute and a routine compliance query.",
    cinHighlight: "mixed",
    detailsHeading: "Recent Coverage",
    details: [
      "Business Standard - Pepe Jeans Innerfashion posts 21% YoY revenue growth in FY24",
      "ET Retail - Pepe Jeans innerwear adds 40 exclusive outlets across South India",
      "The Morning Context - Distributor alleges ₹38L payment delay by innerwear brand",
      "MoneyControl - MCA lists one registered charge, no litigation on record",
    ],
    founderTag: "ET Retail +3",
    founderTagTip: "ET Retail, Business Standard, The Morning Context, MoneyControl",
    footer: "BimaNetra can look for more coverage on this business.",
  },
  sources: [
    { label: "News", result: "hit" },
    { label: "Court Records", result: "hit" },
    { label: "MCA Charges", result: "hit" },
  ],
  verdict: "Risk signals from {sources} sources · Sum Insured suggested",
};

const RISK_NEWS_B: QuoteSearchPanel = {
  query: "Sabyasachi Calcutta LLP",
  tabs: TABS,
  body: {
    tentative: true,
    cinSentence:
      "We couldn't tie this coverage to a verified entity for “Sabyasachi Calcutta LLP”. The results below are unconfirmed and may mix up more than one business.",
    cinHighlight: "unconfirmed",
    detailsHeading: "Unverified Coverage",
    details: [
      "Trade blog - “Sabyasachi Calcutta” linked to a GST notice (entity not corroborated)",
      "Probe42 - a record by this name lists a Kolkata address, unverified",
      "Regional daily - studio expansion reported, no official filing found",
    ],
    founderTag: "2 low-confidence sources",
    founderTagTip: "A trade blog and Probe42, neither verified",
    footer:
      "Confirm the company details so BimaNetra can pull verified coverage before scoring risk.",
  },
  sources: [
    { label: "News", result: "partial" },
    { label: "Court Records", result: "miss" },
    { label: "MCA Charges", result: "partial" },
  ],
  verdict: "Weak signals from {sources} sources · Sum Insured suggested",
};

const RISK_NEWS_C: QuoteSearchPanel = {
  query: "",
  tabs: TABS,
  body: null,
  emptyNote:
    "No news coverage found for this business yet. That's normal for newer businesses - answer the questions below to continue.",
  sources: [
    { label: "News", result: "miss" },
    { label: "Court Records", result: "miss" },
    { label: "MCA Charges", result: "miss" },
  ],
  verdict: "No public records yet · normal for newer businesses",
};

/* Profile (step 0) is a data-collection step: the company name is seeded from
   the typed name; full name / phone / email are entered by the user. Its status
   reacts to fill (collectMode), so one case serves A/B/C. The engine task for
   this step carries no search body. */
const PROFILE_CASE: QuoteCase = {
  search: SEARCH_MATCHED,
  fields: [
    { key: "name", label: "Company Name", mandatory: true, control: "text", value: "", status: "verified" },
    { key: "fullName", label: "Your Full Name", mandatory: true, control: "text", value: "", placeholder: "Enter Full Name", status: "empty" },
    { key: "phone", label: "Your Phone Number", mandatory: true, control: "text", value: "", prefix: "+91", placeholder: "0000 000 000", status: "empty", inputMode: "tel", validate: "phone" },
    { key: "email", label: "Your Email Address", mandatory: true, control: "text", value: "", placeholder: "Enter Email Address", status: "empty", inputMode: "email", validate: "email" },
  ],
};

/* Case A (confirmed — "Pepe Jeans Innerfashion Private Limited") Profile: clicking the "Profile"
   title fills the contact details for the demo. */
const PROFILE_CASE_A: QuoteCase = {
  ...PROFILE_CASE,
  demoFill: { fullName: "Amit Sharma", phone: "9008600661", email: "finance@pepejeans.in" },
};

/* Case B (fuzzy — "Sabyasachi Calcutta") Profile: clicking the "Profile" title
   fills the contact details for the demo. */
const PROFILE_CASE_B: QuoteCase = {
  ...PROFILE_CASE,
  demoFill: { fullName: "Sabyasachi Mukherjee", phone: "9007296854", email: "ceo@sabyasachi.in" },
};

/* Case C (no data — "Studio Two Rupees") Profile: clicking the "Profile" title
   fills the contact details for the demo. */
const PROFILE_CASE_C: QuoteCase = {
  ...PROFILE_CASE,
  demoFill: { fullName: "Ashlen Singh", phone: "9830315312", email: "cdo@studio2rs.in" },
};

/** Fixture for the Directors & Officers Insurance product page (Figma node 179:65816). */
export const mockProductPageContent: ProductPageContent = {
  nav: {
    logoSrc: "/figma/logotype.svg",
    logoAlt: "BimaKavach",
    items: [
      { label: "Policies", hoverLabel: "Products", hasDropdown: true, href: "#" },
      { label: "About Us", hoverLabel: "About Us", href: "#" },
      { label: "Claims", hoverLabel: "Claims", href: "#" },
    ],
    loginLabel: "Login",
  },
  breadcrumbs: [
    { label: "HOME", href: "#" },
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
    videoSources: [{ src: "/media/media-do.webm", type: "video/webm" }],
    stillSrc: "/media/media-do.webp",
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
        { title: "Reads Your Risk", body: "News, court records and filings that shape what D&O cover should cost you." },
        { title: "Fills In the Form for You", body: "Everything it finds is filled in for you to check. You can change any of it." },
      ],
      closeLabel: "Close",
    },
    // The hero asks for the phone number: it tells an existing customer
    // (Case D) from a new one (A to C).
    inputPlaceholder: "Enter Phone Number",
    inputPrefix: "+91",
    inputTooltip: "Already with BimaKavach? We'll find your companies. New here? We'll start your quote.",
    phoneError: "Enter your 10-digit phone number",
    // Hidden demo shortcut: each click on the phone field's info icon cycles
    // a number per case, A → B → C → D. A new customer's (A to C) carries
    // its company: the start modal's company info icon fills that one first.
    demoPhones: [
      { phone: "9008600661", company: "Pepe Jeans Innerfashion Private Limited", name: "Amit Sharma" },
      { phone: "9007296854", company: "Sabyasachi Calcutta LLP", name: "Sabyasachi Mukherjee" },
      { phone: "9830315312", company: "Studio Two Rupees LLP", name: "Ashlen Singh" },
      { phone: "6261447476", name: "Chandra Subhash" },
    ],
    // The default flow (Figma 2074:22728): the name and number first; either
    // field's info icon cycles the demo customers above (A → B → C → D).
    leadFlow: {
      namePlaceholder: "Enter Full Name",
      nameTooltip: "The name we'll put on your quotes and your policy.",
      nameError: "Enter your full name",
      phonePlaceholder: "0000 000 000",
    },
    // The default flow: the legal name first (the logo switches to the
    // phone first).
    companyFlow: {
      placeholder: "Start with your company's legal name",
      tooltip: "To verify you're running a registered business, we need the legal entity name registered against your PAN.",
      emptyError: "Enter your company's legal name to get your quote",
    },
    start: {
      backLabel: "Back",
      closeLabel: "Close",
      phoneLabel: "Your Phone Number",
      phoneTooltip: "The number we'll use for your quotes and your policy.",
      continueLabel: "Continue",
      newCustomer: {
        title: "Continue",
        companyLabel: "Enter Your Legal Company Name",
        companyPlaceholder: "Your company's legal name",
        companyTooltip: "To verify you're running a registered business, we need the legal entity name registered against your PAN.",
      },
      returning: {
        title: "Welcome Back",
        companyLabel: "Select Your Company",
        companyPlaceholder: "Select your company",
        companyTooltip: "The companies on your BimaKavach account.",
        addLabel: "Add a New Company",
        confirm: {
          title: "Confirm Company",
          intro: "We've fetched the details to verify your company. Choose the one that's yours. You can use its CIN to tell which one it is.",
          idLabel: "CIN",
        },
      },
    },
    // The prototype's MCA registry: only these companies are registered
    // (Studio Two Rupees is new, so it has no record). Every legal name is a
    // case alias (quoteModal.caseMatches), so any pick routes.
    companySearch: {
      noResultLabel: "No result for “{query}”.",
      newCompanyLabel: "Enter a new company?",
      recordsLabel: "MCA Records",
      requestLabel: "MCA Search Request",
      registeredLabel: "Registered as:",
      minChars: 3,
      companies: [
        { name: "Pepe Jeans Innerwear", registered: "PEPE JEANS INNERFASHION PRIVATE LIMITED", legalName: "Pepe Jeans Innerfashion Private Limited" },
        { name: "Sabyasachi Calcutta", registered: "SABYASACHI CALCUTTA LLP", legalName: "Sabyasachi Calcutta LLP" },
      ],
    },
    // Hidden demo shortcut: each click on the start modal's company field
    // info icon cycles A → B → C.
    demoNames: ["Pepe Jeans Innerfashion Private Limited", "Sabyasachi Calcutta LLP", "Studio Two Rupees LLP"],
    ctaLabel: "Get Quotes",
    ctaMeta: "in 2 Minutes",
    providersHeading: "Policy Provided by",
    providerShowcase: [
      [
        { src: "/Insurance.Comp/Generali.webp", alt: "Future Generali", width: 36.908 },
        { src: "/Insurance.Comp/Chola.webp", alt: "Cholamandalam MS", width: 67.524 },
        { src: "/Insurance.Comp/Magma.webp", alt: "Magma HDI", width: 72.13 },
      ],
      [
        { src: "/Insurance.Comp/HDFC.webp", alt: "HDFC Ergo", width: 26.724 },
        { src: "/Insurance.Comp/Digit.webp", alt: "Digit Insurance", width: 31.589 },
        { src: "/Insurance.Comp/Navi.webp", alt: "Navi General Insurance", width: 42.032 },
      ],
      [
        { src: "/Insurance.Comp/Bajaj.webp", alt: "Bajaj Allianz General Insurance", width: 51.373 },
        { src: "/Insurance.Comp/Magma.webp", alt: "Magma HDI", width: 72.13 },
        { src: "/Insurance.Comp/Oriental.webp", alt: "Oriental Insurance", width: 63.957 },
      ],
      [
        { src: "/Insurance.Comp/IFFCO.webp", alt: "IFFCO Tokio", width: 38.205 },
        { src: "/Insurance.Comp/Reliance.webp", alt: "Reliance General Insurance", width: 66.227 },
        { src: "/Insurance.Comp/Raheja.webp", alt: "Raheja QBE", width: 80.497 },
      ],
      [
        { src: "/Insurance.Comp/ICICI.webp", alt: "ICICI Lombard General Insurance", width: 69.795 },
        { src: "/Insurance.Comp/SBI.webp", alt: "SBI General Insurance", width: 72.843 },
        { src: "/Insurance.Comp/Shriram.webp", alt: "Shriram General Insurance", width: 50.595 },
      ],
      [
        { src: "/Insurance.Comp/New.India.webp", alt: "New India Assurance", width: 103.33 },
        { src: "/Insurance.Comp/United.webp", alt: "United India Insurance", width: 90.941 },
        { src: "/Insurance.Comp/Royal.webp", alt: "Royal Sundaram", width: 60.519 },
      ],
    ],
  },
  quoteModal: {
    caseMatches: [
      {
        caseId: "A",
        aliases: ["pepe jeans innerfashion private limited", "pepe jeans innerfashion", "pepe jeans innerwear"],
        canonicalName: "Pepe Jeans Innerfashion Private Limited",
        nameHelp: { text: "Retrieved legal company name from MCA." },
      },
      {
        caseId: "B",
        aliases: ["sabyasachi calcutta llp", "sabyasachi calcutta"],
        canonicalName: "Sabyasachi Calcutta LLP",
        nameHelp: { text: "Retrieved legal company name from MCA." },
      },
      // C is also the fallback for any unmatched name; this alias only swaps in
      // the demo company's legal name.
      { caseId: "C", aliases: ["studio two rupees llp", "studio two rupees"], canonicalName: "Studio Two Rupees LLP" },
    ],
    // Case D: an existing customer, found by their phone number. Their
    // companies' details are on file, so the onboarding fills in as Case A
    // does (the Yes/No declarations are still theirs to answer). The CINs,
    // PANs and Chandra Jewelers' details are placeholders.
    returningCustomer: {
      phone: "6261447476",
      profile: { fullName: "Chandra Subhash", phone: "6261447476", email: "chandra@csenterprise.com" },
      companies: [
        {
          name: "CS Enterprise",
          entities: [
            { legalName: "CS Enterprise LTD", cin: "L74999MP2009PLC022417" },
            { legalName: "CS Enterprise PVT LTD", cin: "U74999MP2015PTC034512" },
            { legalName: "CS Enterprise PVT", cin: "U72900MP2018PTC046203" },
            { legalName: "CS Enterprise LLP", cin: "U74140MP2019PTC048861" },
            { legalName: "CS Enterprise Partners & Partners", cin: "U74900MP2021PTC055390" },
          ],
          values: { type: "Partnership Firm", business: "Professional Services", turnover: "Up to ₹1 Cr", cin: "AAKFC6214M", coverage: "₹10 Cr" },
        },
        {
          name: "Chandra Jewelers",
          entities: [
            { legalName: "Chandra Jewelers LTD", cin: "L36911MP2012PLC028734" },
            { legalName: "Chandra Jewelers PVT LTD", cin: "U36911MP2016PTC040118" },
            { legalName: "Chandra Jewelers LLP", cin: "U36912MP2020PTC052476" },
          ],
          values: { type: "Partnership Firm", business: "Retail & Wholesale", turnover: "Up to ₹1 Cr", cin: "AAKFC8831J", coverage: "₹10 Cr" },
        },
      ],
    },
    // The lead flow: no Profile step and no PAN in Business (it's read from
    // the uploads at checkout); the email is asked in Risk instead.
    leadFlow: {
      emailHelp: "Your email address helps us give you the best experience",
      dropFields: ["cin"],
    },
    stepperLabels: ["Profile", "Business", "Risk"],
    ctaLabel: "Get Instant Quotes",
    // Steps before the last only move the flow on.
    continueLabel: "Confirm and Continue",
    editTitle: "Edit Details",
    saveLabel: "Save Details",
    submitBlocked: {
      researching: "BimaNetra is still filling this step",
      fields: "Fill in the required fields first",
    },
    sourceResultTips: {
      hit: "Found a match",
      partial: "Found a partial match",
      miss: "No records found",
    },
    // Live meter denominator: Company 1 + Profile 3 + Business 3 + Insurance 3.
    // CIN is non-mandatory (excluded).
    validationMessages: {
      percent: "Enter a number from 0 to 100",
      phone: "Enter your 10-digit phone number",
      email: "Enter a valid email address",
      pan: "PAN numbers look like ABCDE1234F",
    },
    // The persistent left-panel task-runner; one task per form step (index-aligned).
    engine: {
      messageTemplate: "BimaNetra is running 3 tasks to personalise your quote for {company}",
      headingLabels: ["Getting Started", "Assessing Business", "Assessing Risk"],
      progressLabel: "Researching",
      // The template scan for now; "findings" brings back the generated
      // research (each case's search panel, kept as it was).
      researchView: "scan",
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
          doneLabel: "Business Secured",
          hasSearch: true,
          scanLines: ["Probing MCA Data", "Reading Director History", "Studying Company Financials"],
        },
        {
          activeLabel: "Assessing Risk",
          waitingLabel: "Risk Assessed. Waiting for Confirmation",
          doneLabel: "Risk Insured",
          hasSearch: true,
          scanLines: ["Assessing Business", "Understanding Risk", "Calculating Sum Insured"],
        },
      ],
    },
    completeToast: {
      title: "Preparing your quotes",
      description: "We're putting together your personalised D&O quotes from our insurers.",
    },
    steps: [
      // ── Step 0: Profile — collect the user's contact details (no branching). ──
      {
        key: "profile",
        title: "Profile",
        activeTab: "",
        collectMode: true,
        cases: { A: PROFILE_CASE_A, B: PROFILE_CASE_B, C: PROFILE_CASE_C },
      },
      // ── Step 1: Business — the typed name resolves A/B/C. ──────────────
      {
        key: "business",
        title: "Business",
        activeTab: "BimaNetra",
        cases: {
          // A — probe confirmed the record: filled, green, PAN last.
          A: {
            fields: [
              { key: "type", label: "Company Type", mandatory: true, control: "select", value: "Private Limited Company", options: COMPANY_TYPE_OPTIONS, status: "success" },
              { key: "business", label: "Type of Business", mandatory: true, control: "select", value: "Retail & Wholesale", options: BUSINESS_OPTIONS, status: "success" },
              { key: "turnover", label: "Company's Annual Turnover", mandatory: true, control: "select", value: "₹5 Cr to ₹50 Cr", options: TURNOVER_OPTIONS, status: "success" },
              { key: "cin", label: "Company PAN", control: "text", validate: "pan", upper: true, maxLength: 10, value: "AAJCP5565B", status: "success" },
            ],
            search: SEARCH_MATCHED,
          },
          // B — MCA confirmed the PAN, but classification is a web guess: PAN green,
          // type/business yellow, turnover blank.
          B: {
            fields: [
              { key: "type", label: "Company Type", mandatory: true, control: "select", value: "Limited Liability Partnership", options: COMPANY_TYPE_OPTIONS, status: "fuzzy", helpText: FETCH_DISCLAIMER },
              { key: "business", label: "Type of Business", mandatory: true, control: "select", value: "Unclassified / Miscellaneous", options: BUSINESS_OPTIONS, status: "fuzzy", helpText: FETCH_DISCLAIMER },
              { key: "turnover", label: "Company's Annual Turnover", mandatory: true, control: "select", value: "", placeholder: "Select Annual Turnover", options: TURNOVER_OPTIONS, status: "empty" },
              { key: "cin", label: "Company PAN", control: "text", validate: "pan", upper: true, maxLength: 10, value: "AATFS4271L", placeholder: "Enter PAN", status: "success" },
            ],
            search: SEARCH_FUZZY,
          },
          // C — nothing found: empty, manual entry, CIN last.
          // Clicking the "Business" title fills Studio Two Rupees' details (demo).
          C: {
            demoFill: { type: "Limited Liability Partnership", business: "IT & Digital Businesses", turnover: "Up to ₹1 Cr", cin: "AAABC1234A" },
            fields: [
              { key: "type", label: "Company Type", mandatory: true, control: "select", value: "", placeholder: "Select Company Type", options: COMPANY_TYPE_OPTIONS, status: "empty" },
              { key: "business", label: "Type of Business", mandatory: true, control: "select", value: "", placeholder: "Select Type of Business", options: BUSINESS_OPTIONS, status: "empty" },
              { key: "turnover", label: "Company's Annual Turnover", mandatory: true, control: "select", value: "", placeholder: "Select Annual Turnover", options: TURNOVER_OPTIONS, status: "empty" },
              { key: "cin", label: "Company PAN", control: "text", validate: "pan", upper: true, maxLength: 10, value: "", placeholder: "Enter PAN", status: "empty" },
            ],
            search: SEARCH_EMPTY,
          },
        },
      },
      // ── Step 2: Risk — same resolved case, DO questions + coverage. ─
      {
        key: "insurance",
        title: "Risk",
        activeTab: "News",
        cases: {
          // A (Matched): the Yes/No declarations are the customer's to answer
          // (never prefilled); coverage set, green.
          A: {
            personalize: {
              pendingLabel: "Your sum insured is being personalised",
              doneLabel: "Your sum insured is personalised!",
              skipLabel: "Skip",
            },
            fields: [
              { key: "existingPolicy", label: "Does your business have an existing Directors & Officers policy?", mandatory: true, control: "toggle", declared: true, value: "", options: ["Yes", "No"], status: "empty" },
              { key: "claims5y", label: "Any claims or incidents in the last 5 years?", mandatory: true, control: "toggle", declared: true, value: "", options: ["Yes", "No"], status: "empty" },
              { key: "coverage", label: SUM_INSURED_LABEL, infoTooltip: SUM_INSURED_TOOLTIP, mandatory: true, control: "select", value: "₹10 Cr", options: COVERAGE_OPTIONS, optionGroups: COVERAGE_GROUPS, status: "success", helpText: "Typical for businesses your size", helpTone: "success" },
            ],
            search: RISK_NEWS_A,
          },
          // B (Fuzzy): the Yes/No declarations left to the customer, as in A;
          // the same auto-personalize badge as A (loading → green
          // "Personalised!", Skip goes away), sum insured in A's purple
          // filled state with a black suggestion line.
          B: {
            personalize: {
              pendingLabel: "Your sum insured is being personalised",
              doneLabel: "Your sum insured is personalised!",
              skipLabel: "Skip",
            },
            fields: [
              { key: "existingPolicy", label: "Does your business have an existing Directors & Officers policy?", mandatory: true, control: "toggle", declared: true, value: "", options: ["Yes", "No"], status: "empty" },
              { key: "claims5y", label: "Any claims or incidents in the last 5 years?", mandatory: true, control: "toggle", declared: true, value: "", options: ["Yes", "No"], status: "empty" },
              { key: "coverage", label: SUM_INSURED_LABEL, infoTooltip: SUM_INSURED_TOOLTIP, mandatory: true, control: "select", value: "₹10 Cr", options: COVERAGE_OPTIONS, optionGroups: COVERAGE_GROUPS, status: "success", helpText: "Typical for businesses your size", helpTone: "basic" },
            ],
            search: RISK_NEWS_B,
          },
          // C (No Data) — nothing found: toggles empty + mandatory, sum insured
          // blank. Clicking the "Risk" title fills No / No / ₹5 Cr (demo).
          C: {
            demoFill: { existingPolicy: "No", claims5y: "No", coverage: "₹5 Cr" },
            fields: [
              { key: "existingPolicy", label: "Does your business have an existing Directors & Officers policy?", mandatory: true, control: "toggle", declared: true, value: "", options: ["Yes", "No"], status: "empty" },
              { key: "claims5y", label: "Any claims or incidents in the last 5 years?", mandatory: true, control: "toggle", declared: true, value: "", options: ["Yes", "No"], status: "empty" },
              { key: "coverage", label: SUM_INSURED_LABEL, infoTooltip: SUM_INSURED_TOOLTIP, mandatory: true, control: "select", value: "", placeholder: "Select Your Sum Insured", options: COVERAGE_OPTIONS, optionGroups: COVERAGE_GROUPS, status: "empty" },
            ],
            search: RISK_NEWS_C,
          },
        },
      },
    ],
  },
  tickerPhrases: ["quotes in minutes", "coverage in minutes"],
  flourishSrc: "/media/products/do-large.png",
  focusHero: {
    eyebrow: "Directors & Officers Insurance",
    plpIconSrc: "/media/products/do.png",
    // Starting (lowest) yearly premium per cover. Mock numbers: ₹10 Crore at
    // ₹10,000 matches the feed's priced quotes.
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
    coveredIconSrc: "/media/coverage-check.svg",
    coveredChips: [
      "Covers legal & defence costs",
      "Covers settlements & damages",
      "Covers regulatory investigations",
      "Protects directors' personal assets",
      "Covers employee lawsuits",
      "Covers shareholder claims",
    ],
    privacyLine: "We use your company name to look up public records, so we can assess your risk better.",
  },
};
