import type { CheckoutField, CheckoutUpload, WcCheckoutContent, WcStepContent } from "@/types/checkout";

/**
 * Workmen's Compensation's checkout (from the live WC flow,
 * Context/wc-business-types-live.md): Primary → Project → Company → KYC →
 * Review, on one of three paths picked by the buy popup:
 *  - company: not a sole proprietor (company name, GST certificate);
 *  - proprietor: a sole proprietor without GST (Sole Proprietor Details, an
 *    ID document front and back);
 *  - tradeGst: a sole proprietor with GST (trade name, GST certificate).
 */

const ADDRESS_PLACEHOLDER = "Example: 3rd Floor, 1203A, 25th B Main Rd, Sector 2, HSR Layout, Bengaluru, Karnataka 560102";
const AMOUNT_WORDS = { template: "Rupees {amount}", crore: "Crore", lakh: "Lakh", thousand: "Thousand" };

/* Risk location: state → city → pincodes (a few per state, for the demo). */
const RISK_PLACES: Record<string, Record<string, string[]>> = {
  "Andaman and Nicobar Islands": { "Port Blair": ["744101", "744103"] },
  "Andhra Pradesh": { Visakhapatnam: ["530001", "530016"], Vijayawada: ["520001", "520010"] },
  "Arunachal Pradesh": { Itanagar: ["791111", "791113"] },
  Assam: { Guwahati: ["781001", "781005"], Dibrugarh: ["786001"] },
  Bihar: { Patna: ["800001", "800020"], Gaya: ["823001"] },
  Chandigarh: { Chandigarh: ["160017", "160022"] },
  Chhattisgarh: { Raipur: ["492001", "492013"], Bilaspur: ["495001"] },
  "Dadra and Nagar Haveli and Daman and Diu": { Silvassa: ["396230"], Daman: ["396210"] },
  Delhi: { "New Delhi": ["110001", "110020"] },
  Goa: { Panaji: ["403001"], Margao: ["403601"] },
  Gujarat: { Ahmedabad: ["380001", "380015"], Surat: ["395003", "395007"], Vadodara: ["390001"] },
  Haryana: { Gurugram: ["122001", "122018"], Faridabad: ["121001"] },
  "Himachal Pradesh": { Shimla: ["171001"], Solan: ["173212"] },
  "Jammu and Kashmir": { Srinagar: ["190001"], Jammu: ["180001"] },
  Jharkhand: { Ranchi: ["834001"], Jamshedpur: ["831001"] },
  Karnataka: { Bengaluru: ["560001", "560095", "560102"], Mysuru: ["570001"] },
  Kerala: { Kochi: ["682001", "682030"], Thiruvananthapuram: ["695001"] },
  Ladakh: { Leh: ["194101"] },
  Lakshadweep: { Kavaratti: ["682555"] },
  "Madhya Pradesh": { Indore: ["452001", "452010", "452015"], Bhopal: ["462001"] },
  Maharashtra: { Mumbai: ["400001", "400013"], Pune: ["411001", "411057"], Nagpur: ["440001"] },
  Manipur: { Imphal: ["795001"] },
  Meghalaya: { Shillong: ["793001"] },
  Mizoram: { Aizawl: ["796001"] },
  Nagaland: { Kohima: ["797001"], Dimapur: ["797112"] },
  Odisha: { Bhubaneswar: ["751001", "751024"], Cuttack: ["753001"] },
  Puducherry: { Puducherry: ["605001"] },
  Punjab: { Ludhiana: ["141001"], Amritsar: ["143001"] },
  Rajasthan: { Jaipur: ["302001", "302017"], Jodhpur: ["342001"] },
  Sikkim: { Gangtok: ["737101"] },
  "Tamil Nadu": { Chennai: ["600001", "600032"], Coimbatore: ["641001"] },
  Telangana: { Hyderabad: ["500001", "500081"], Warangal: ["506002"] },
  Tripura: { Agartala: ["799001"] },
  "Uttar Pradesh": { Lucknow: ["226001"], Noida: ["201301"], Kanpur: ["208001"] },
  Uttarakhand: { Dehradun: ["248001"], Haridwar: ["249401"] },
  "West Bengal": { Kolkata: ["700001", "700029"], Howrah: ["711101"] },
  "Outside India": { "Outside India": ["Not Applicable"] },
};

const RISK_CITIES = Object.fromEntries(Object.entries(RISK_PLACES).map(([state, cities]) => [state, Object.keys(cities)]));
/** A pincode's [state, city]: typing a known pincode fills both. */
const RISK_PIN_PLACES = Object.fromEntries(
  Object.entries(RISK_PLACES).flatMap(([state, cities]) => Object.entries(cities).flatMap(([city, pins]) => pins.map((pin) => [pin, [state, city]]))),
);

const OCCUPATIONS = [
  "Software Professional",
  "Supervisor",
  "Clerical",
  "Salesperson",
  "Self-Employed Professional",
  "Businessman / Industrialist - Large Scale",
  "Businessman / Industrialist - Medium Scale",
  "Businessman / Industrialist - Small Scale",
  "Shop Owner",
  "Student",
  "Not Working",
  "Housewife",
  "Advocate / Lawyer",
  "Chartered Accountant",
  "Labourer",
  "Others",
  "Retired",
  "Farming",
  "Service",
  "Politically Exposed Person",
];

/* ── Fields ──────────────────────────────────────────────────────────── */

const fullName: CheckoutField = { key: "fullName", label: "Full Name As Per PAN", reviewLabel: "Full Name", mandatory: true, control: "text", seedFrom: "fullName", status: "verified", placeholder: "Enter Full Name" };
const companyName: CheckoutField = { key: "companyName", label: "Company Name As Per PAN Or GSTIN", reviewLabel: "Company Name", mandatory: true, control: "text", seedFrom: "companyName", status: "verified", placeholder: "Enter Company Name", keepForOtherPerson: true };
const tradeName: CheckoutField = { key: "tradeName", label: "Trade Name As Per GSTIN", reviewLabel: "Trade Name", mandatory: true, control: "text", seedFrom: "companyName", status: "verified", placeholder: "Enter Trade Name", keepForOtherPerson: true };
// The lead's number: locked, and kept when buying in another person's name.
const phone: CheckoutField = { key: "phone", label: "Mobile Number", mandatory: true, control: "text", seedFrom: "phone", status: "verified", prefix: "+91", placeholder: "0000 000 000", inputMode: "tel", validate: "phone", locked: true, keepForOtherPerson: true };
const email: CheckoutField = { key: "email", label: "Email Address", mandatory: true, control: "text", seedFrom: "email", status: "verified", placeholder: "Enter Email Address", inputMode: "email", validate: "email" };

const SPECIFIC = { key: "riskLocation", equals: "Specific Location" };
const PROJECT_FIELDS: CheckoutField[] = [
  { key: "workers", label: "Number of Workers", mandatory: true, control: "text", seedFrom: "workers", status: "verified", placeholder: "Enter Number of Workers", inputMode: "numeric", maxLength: 6, digits: true },
  { key: "salary", label: "Monthly Salary of Workers", mandatory: true, control: "text", seedFrom: "salary", status: "verified", prefix: "₹", placeholder: "Amount in Rupees", inputMode: "numeric", maxLength: 12, amountWords: AMOUNT_WORDS },
  { key: "riskLocation", label: "Risk Location", mandatory: true, control: "select", value: "All India Coverage", status: "success", placeholder: "Select Risk Location", options: ["All India Coverage", "Specific Location"] },
  { key: "riskAddress", label: "Risk Address", mandatory: true, control: "textarea", status: "empty", placeholder: ADDRESS_PLACEHOLDER, showIf: SPECIFIC },
  { key: "riskPincode", label: "Pincode", reviewLabel: "Risk Pincode", mandatory: true, control: "text", status: "empty", placeholder: "Enter Pincode", inputMode: "numeric", maxLength: 6, validate: "pincode", showIf: SPECIFIC, lockedUntil: "riskAddress" },
  // Filled from the pincode; picked by hand only for a pincode we don't know.
  { key: "riskState", label: "Risk State", mandatory: true, control: "select", status: "empty", placeholder: "Select State", options: Object.keys(RISK_PLACES), showIf: SPECIFIC, lockedUntil: "riskPincode" },
  { key: "riskCity", label: "Risk City", mandatory: true, control: "select", status: "empty", placeholder: "Select City", showIf: SPECIFIC, dependsOn: { key: "riskState", optionsFrom: "riskCities" } },
];

const address: CheckoutField = { key: "address", label: "Address", mandatory: true, control: "textarea", status: "empty", placeholder: ADDRESS_PLACEHOLDER };
const pincode: CheckoutField = { key: "pincode", label: "Pincode", mandatory: true, control: "text", status: "empty", placeholder: "Enter Pincode", inputMode: "numeric", maxLength: 6, validate: "pincode" };
const COMPANY_FIELDS: CheckoutField[] = [
  address,
  pincode,
  { key: "place", label: "Place of Incorporation", mandatory: true, control: "text", status: "empty", placeholder: "Enter Place of Incorporation" },
  { key: "incorporationDate", label: "Incorporation Date", mandatory: true, control: "text", status: "empty", placeholder: "DD/MM/YYYY", inputMode: "numeric", maxLength: 10, validate: "date" },
];
const PROPRIETOR_FIELDS: CheckoutField[] = [
  { key: "salutation", label: "Title", mandatory: true, control: "select", status: "empty", placeholder: "Select Title", options: ["Mr", "Mrs", "Ms"] },
  { key: "maritalStatus", label: "Marital Status", mandatory: true, control: "select", status: "empty", placeholder: "Select Marital Status", options: ["Single", "Married", "Divorced", "Separated"] },
  { key: "occupation", label: "Occupation", mandatory: true, control: "select", status: "empty", placeholder: "Select Occupation", options: OCCUPATIONS },
  { key: "dob", label: "Date of Birth", mandatory: true, control: "text", status: "empty", placeholder: "DD/MM/YYYY", inputMode: "numeric", maxLength: 10, validate: "date" },
  address,
  pincode,
  { key: "panNumber", label: "PAN Number", mandatory: true, control: "text", status: "empty", placeholder: "Enter PAN Number", maxLength: 10, validate: "pan", upper: true },
];

const GST_CERTIFICATE: CheckoutUpload = { key: "gstCertificate", label: "GST Certificate", reviewLabel: "GST Certificate", title: "Upload GST Certificate", accept: ".pdf,application/pdf" };
const DOC_CHOSEN = { key: "docType" };
const DOC_ACCEPT = ".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp";

/* ── Steps ───────────────────────────────────────────────────────────── */

const primary = (fields: CheckoutField[]): WcStepContent => ({
  title: "Primary Details",
  banner: "These details will be shown on your policy & used for communication. You can purchase the policy in another person's name by selecting the option below.",
  sectionTitle: "Primary Policy Details",
  reviewTitle: "Primary Details",
  otherPerson: "live",
  fields,
});

const PROJECT: WcStepContent = {
  title: "Project Details",
  banner: "Please enter the correct details. These details will affect your policy premium.",
  sectionTitle: "Worker Details",
  reviewTitle: "Project Details",
  otherPerson: "hidden",
  fields: PROJECT_FIELDS,
  groups: [
    { subline: "Type of Business: {business}", keys: ["workers", "salary"] },
    { title: "Risk Location To Be Covered", keys: ["riskAddress", "riskPincode", "riskCity", "riskState"], trio: ["riskPincode", "riskCity", "riskState"], toggle: { key: "riskLocation", label: "All India Coverage", on: "All India Coverage", off: "Specific Location" } },
  ],
};

const COMPANY: WcStepContent = {
  title: "Company Details",
  banner: "Please enter the correct details. They will be shown on your policy document.",
  sectionTitle: "Company Details",
  reviewTitle: "Company Details",
  otherPerson: "hidden",
  fields: COMPANY_FIELDS,
  // Address, then Pincode, Place of Incorporation and Incorporation Date in one row.
  groups: [{ keys: ["address", "pincode", "place", "incorporationDate"], trio: ["pincode", "place", "incorporationDate"] }],
};

const KYC_BANNER = "As per IRDAI guidelines, completing KYC is mandatory to issue your policy.";
const GST_KYC: WcStepContent = {
  title: "KYC Details",
  banner: KYC_BANNER,
  sectionTitle: "KYC Details",
  reviewTitle: "KYC Details",
  otherPerson: "hidden",
  // Never typed: read from the GST certificate once it's uploaded.
  fields: [{ key: "gstin", label: "GSTIN", mandatory: true, control: "text", status: "empty", placeholder: "Read from your GST certificate", maxLength: 15, upper: true, validate: "gstin", locked: true }],
  uploads: [GST_CERTIFICATE],
  uploadsBeside: true,
};

export const WC_CHECKOUT_PATHS: WcCheckoutContent = {
  steps: ["primary", "project", "company", "kyc", "review"],
  stepperLabels: { primary: "Primary", project: "Project", company: "Company", kyc: "KYC", review: "Review" },
  tokens: { doc: "docType" },
  options: {
    riskCities: RISK_CITIES,
    riskPinPlaces: RISK_PIN_PLACES,
    // What reading each ID's front returns (the demo's OCR).
    docNumbers: {
      "Aadhaar Card": ["4829 1573 6204"],
      "Driving Licence": ["GJ01 20170012345"],
      Passport: ["Z4821573"],
      "Voter ID": ["GJA4821573"],
    },
    // What reading a new customer's GST certificate returns.
    gstin: { read: ["24ABKFR3821L1Z6"] },
  },
  // Case F: CS Enterprise LLP (Chandra Subhash), on file from an earlier policy.
  existing: {
    values: {
      tradeName: "CS Enterprise",
      gstin: "23AAKFC6214M1ZK",
      address: "2nd Floor, 14 Ratlam Kothi, Indore, Madhya Pradesh 452001",
      pincode: "452001",
      place: "Indore",
      incorporationDate: "14/06/2019",
      salutation: "Mr",
      maritalStatus: "Married",
      occupation: "Businessman / Industrialist - Small Scale",
      dob: "08/02/1984",
      panNumber: "AKZPS4821M",
      docType: "Aadhaar Card",
      docNumber: "4829 1573 6204",
    },
    files: {
      gstCertificate: "CSEnterprise-GST-Certificate.pdf",
      docFront: "Chandra-Subhash-Aadhaar-Front.pdf",
      docBack: "Chandra-Subhash-Aadhaar-Back.pdf",
    },
  },
  byPath: {
    company: { primary: primary([fullName, companyName, phone, email]), project: PROJECT, company: COMPANY, kyc: GST_KYC },
    proprietor: {
      primary: primary([fullName, phone, email]),
      project: PROJECT,
      company: { ...COMPANY, sectionTitle: "Sole Proprietor Details", reviewTitle: "Sole Proprietor Details", fields: PROPRIETOR_FIELDS, groups: undefined },
      kyc: {
        ...GST_KYC,
        uploadsBeside: false,
        fields: [
          { key: "docType", label: "Type of Document", reviewLabel: "Document", mandatory: true, control: "select", status: "empty", placeholder: "Select Document Type", options: ["Aadhaar Card", "Driving Licence", "Passport", "Voter ID"] },
          // Never typed: read from the front upload (as D&O's KYC reads its documents).
          { key: "docNumber", label: "{doc} Number", mandatory: true, control: "text", status: "empty", placeholder: "Read from your {doc} upload", maxLength: 20, upper: true, locked: true, showIf: DOC_CHOSEN, clearsWith: "docType" },
        ],
        uploadsHint: "Please upload PDF files or images of the front and back of your {doc}",
        uploads: [
          { key: "docFront", label: "{doc} Front", reviewLabel: "{doc} Front", title: "Upload {doc} Front", accept: DOC_ACCEPT, showIf: DOC_CHOSEN, clearsWith: "docType" },
          { key: "docBack", label: "{doc} Back", reviewLabel: "{doc} Back", title: "Upload {doc} Back", accept: DOC_ACCEPT, showIf: DOC_CHOSEN, clearsWith: "docType" },
        ],
      },
    },
    tradeGst: { primary: primary([fullName, tradeName, phone, email]), project: PROJECT, company: COMPANY, kyc: GST_KYC },
  },
};
