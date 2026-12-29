import dayjs from "dayjs";

export const NEXT_IMAGE_BASE_URL = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;
export const phoneNumberPattern = /^[0-4]\d{9}$/;

export const filterEnableData = (data) => {
  return data?.filter((item) => item.enabled);
};

export const orderBy = (data, key) => {
  return data?.sort((a, b) => a[key] - b[key]);
};

export const numberWithCommas = (x) => {
  // return x?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "";
  return x ? parseInt(x).toLocaleString("hi-IN") : "";
};

export const isSingleTransitPolicy = (policy) => {
  const shortName =
    policy?.product_data?.shortName ||
    policy?.product_data?.product?.shortName;

  return String(shortName || "").trim().toUpperCase() === "STP";
};

export const getEffectivePolicyEndDate = (policy) => {
  if (isSingleTransitPolicy(policy)) {
    const startDate = policy?.policyStartDate
      ? dayjs(policy.policyStartDate)
      : null;
    return startDate && startDate.isValid() ? startDate.add(15, "day") : null;
  }

  const endDate = policy?.policyEndDate ? dayjs(policy.policyEndDate) : null;
  return endDate && endDate.isValid() ? endDate : null;
};

export const getStatus = (item) => {
  const policyEndDate = getEffectivePolicyEndDate(item);
  if (policyEndDate && policyEndDate.isBefore(dayjs(), "day")) {
    return "expired";
  } else if (!item.insurerPolicyNumber) {
    return "pending";
  }
  if (
    !isSingleTransitPolicy(item) &&
    policyEndDate &&
    policyEndDate.diff(dayjs(), "days") < 45
  ) {
    return "expiring";
  }
  if (policyEndDate && !policyEndDate.isBefore(dayjs(), "day")) {
    return "confirm";
  } else return "";
};

export const getQuotesStatus = (item) => {
  if (
    new Date(new Date().getTime() - 45 * 24 * 60 * 60 * 1000) >
    new Date(item.updatedAt)
  ) {
    return "expired";
  } else {
    return "progress";
  }
};

export const getFileFromUrl = async (url, name, defaultType = "image/jpeg") => {
  const response = await fetch(url);
  const data = await response.blob();
  return new File([data], name, {
    type: data.type || defaultType,
  });
};

export const PF_STATUS = {
  NOT_STARTED: "not-started",
  STARTED: "started",
  FILLED: "filled",
  SIGNED: "signed",
};

export const PERMISSION = {
  QUOTE_PAGE: "QUOTE_PAGE",
  WRITE_QUOTE: "WRITE_QUOTE",
  READ_QUOTE: "READ_QUOTE",

  CLAIM_PAGE: "CLAIM_PAGE",
  READ_CLAIM: "READ_CLAIM",
  WRITE_CLAIM: "WRITE_CLAIM",

  REQUEST_PAGE: "REQUEST_PAGE",
  READ_REQUEST: "READ_REQUEST",
  WRITE_REQUEST: "WRITE_REQUEST",

  ADMIN_ACCESS_PAGE: "ADMIN_ACCESS_PAGE",
  READ_POC: "READ_POC",
  WRITE_POC: "WRITE_POC",

  SHOP_COVERAGE: "SHOP_COVERAGE",
  SUPPORT: "SUPPORT",

  POLICIES_PAGE: "POLICIES_PAGE",
  READ_POLICY: "READ_POLICY",

  READ_POLICY_FILE: "READ_POLICY_FILE",
  READ_MANDATE_LETTER_FILE: "READ_MANDATE_LETTER_FILE",
  READ_RISK_HELD_LETTER: "READ_RISK_HELD_LETTER",
  READ_TAX_INVOICE_FILE: "READ_TAX_INVOICE_FILE",
  READ_GST_FILE: "READ_GST_FILE",
  READ_PAN_CARD_FILE: "READ_PAN_CARD_FILE",
  READ_AADHAR_FILE: "READ_AADHAR_FILE",
  READ_QUOTE_FILE: "READ_QUOTE_FILE",
  READ_ADDITIONAL_DOCUMENT: "READ_ADDITIONAL_DOCUMENT",
  READ_ENDORSEMENT_COPY_FILE: "READ_ENDORSEMENT_COPY_FILE",
  READ_OLD_POLICIES_FILE: "READ_OLD_POLICIES_FILE",
  READ_CERTIFICATE_INSURANCE_FILE: "READ_CERTIFICATE_INSURANCE_FILE",
  READ_PROPOSAL_FILE: "READ_PROPOSAL_FILE",

  WRITE_PROPOSAL_FORM: "WRITE_PROPOSAL_FORM",
  WRITE_MANDATE_LETTER: "WRITE_MANDATE_LETTER",
  WRITE_MARINE_DECLARATION: "WRITE_MARINE_DECLARATION",
};

const DOCUMENT_PERMISSION_ALIASES = {
  policy_copy: PERMISSION.READ_POLICY_FILE,
  policy_document: PERMISSION.READ_POLICY_FILE,
  mandate_letter: PERMISSION.READ_MANDATE_LETTER_FILE,
  risk_held_letter: PERMISSION.READ_RISK_HELD_LETTER,
  tax_invoice: PERMISSION.READ_TAX_INVOICE_FILE,
  gst: PERMISSION.READ_GST_FILE,
  gst_certificate: PERMISSION.READ_GST_FILE,
  pan: PERMISSION.READ_PAN_CARD_FILE,
  pan_card: PERMISSION.READ_PAN_CARD_FILE,
  aadhar: PERMISSION.READ_AADHAR_FILE,
  aadhaar: PERMISSION.READ_AADHAR_FILE,
  aadhar_card: PERMISSION.READ_AADHAR_FILE,
  aadhaar_card: PERMISSION.READ_AADHAR_FILE,
  quote: PERMISSION.READ_QUOTE_FILE,
  quote_file: PERMISSION.READ_QUOTE_FILE,
  additional_document: PERMISSION.READ_ADDITIONAL_DOCUMENT,
  endorsement: PERMISSION.READ_ENDORSEMENT_COPY_FILE,
  endorsement_copy: PERMISSION.READ_ENDORSEMENT_COPY_FILE,
  old_policy: PERMISSION.READ_OLD_POLICIES_FILE,
  old_policies: PERMISSION.READ_OLD_POLICIES_FILE,
  other_broker_policy: PERMISSION.READ_OLD_POLICIES_FILE,
  certificate_insurance: PERMISSION.READ_CERTIFICATE_INSURANCE_FILE,
  certificate_of_insurance: PERMISSION.READ_CERTIFICATE_INSURANCE_FILE,
  proposal: PERMISSION.READ_PROPOSAL_FILE,
  proposal_form: PERMISSION.READ_PROPOSAL_FILE,
};

const normalizeDocumentKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

export const hasPermission = (company = {}, activeMenu) => {
  return (
    company.role?.role?.toLowerCase() === "owner" ||
    !company?.roleActions?.some(
      (action) => action?.resource?.resource_name === activeMenu
    )
  );
};

export const getItemCompanyId = (item = {}) =>
  item?.companyDetails?.company_id ??
  item?.companyDetails?.companyId ??
  item?.companyDetails?.id ??
  item?.company?.id ??
  item?.company?.company_id ??
  item?.company?.companyId ??
  item?.companyId ??
  item?.company_id ??
  item?.company_uuid ??
  item?.companyUuid ??
  null;

export const resolveCompanyPermissionContext = ({
  currentClient,
  currentCompanyPermission,
  item,
}) => {
  const itemCompanyId = getItemCompanyId(item);
  const companies = Array.isArray(currentClient?.companies)
    ? currentClient.companies
    : [];

  if (itemCompanyId !== undefined && itemCompanyId !== null && itemCompanyId !== "") {
    const matchedCompany = companies.find(
      (company) => String(company?.id) === String(itemCompanyId)
    );

    if (matchedCompany) {
      return matchedCompany;
    }

    if (
      currentCompanyPermission?.id &&
      String(currentCompanyPermission.id) === String(itemCompanyId)
    ) {
      return currentCompanyPermission;
    }
  }

  if (currentCompanyPermission?.id) {
    return currentCompanyPermission;
  }

  return null;
};

export const resolveDocumentReadPermission = (document) => {
  const candidates =
    typeof document === "string"
      ? [document]
      : [
          document?.documentType,
          document?.documentName,
          document?.resource_name,
          document?.label,
          document?.name,
        ];

  for (const candidate of candidates) {
    const normalized = normalizeDocumentKey(candidate);
    if (!normalized) continue;

    if (DOCUMENT_PERMISSION_ALIASES[normalized]) {
      return DOCUMENT_PERMISSION_ALIASES[normalized];
    }

    if (normalized.includes("risk_held")) {
      return PERMISSION.READ_RISK_HELD_LETTER;
    }
    if (normalized.includes("tax_invoice")) {
      return PERMISSION.READ_TAX_INVOICE_FILE;
    }
    if (normalized.includes("mandate_letter")) {
      return PERMISSION.READ_MANDATE_LETTER_FILE;
    }
    if (normalized.includes("proposal")) {
      return PERMISSION.READ_PROPOSAL_FILE;
    }
    if (normalized.includes("endorsement")) {
      return PERMISSION.READ_ENDORSEMENT_COPY_FILE;
    }
    if (normalized.includes("certificate") && normalized.includes("insurance")) {
      return PERMISSION.READ_CERTIFICATE_INSURANCE_FILE;
    }
    if (normalized.includes("old") && normalized.includes("policy")) {
      return PERMISSION.READ_OLD_POLICIES_FILE;
    }
    if (normalized.includes("additional")) {
      return PERMISSION.READ_ADDITIONAL_DOCUMENT;
    }
    if (normalized.includes("policy") && normalized.includes("copy")) {
      return PERMISSION.READ_POLICY_FILE;
    }
    if (normalized === "gst" || normalized.includes("gst_certificate")) {
      return PERMISSION.READ_GST_FILE;
    }
    if (normalized === "pan" || normalized.includes("pan_card")) {
      return PERMISSION.READ_PAN_CARD_FILE;
    }
    if (
      normalized === "aadhar" ||
      normalized === "aadhaar" ||
      normalized.includes("aadhar_card") ||
      normalized.includes("aadhaar_card")
    ) {
      return PERMISSION.READ_AADHAR_FILE;
    }
    if (normalized === "quote" || normalized.includes("quote_file")) {
      return PERMISSION.READ_QUOTE_FILE;
    }
  }

  return null;
};

export const hasDocumentPermissionForItem = ({
  currentClient,
  currentCompanyPermission,
  item,
  permissionKey,
}) => {
  if (!permissionKey) return true;

  const company = resolveCompanyPermissionContext({
    currentClient,
    currentCompanyPermission,
    item,
  });

  if (!company) return false;

  return hasPermission(company, permissionKey);
};

export function popupOpenWithCheckingPermission(link) {
  let popup = window.open(link, "_blank");
  if (!popup || popup.closed || typeof popup.closed === "undefined") {
    alert(
      "Your browser is blocking pop-ups. Please allow pop-ups in your browser settings."
    );
  }
}

export const INSTANT_QUOTE_LIST = [
  "mx_Future_Generali_India_Insurance_Quote",
  "mx_Cholamandalam_MS_General_Insurance_Quote",
  "mx_Magma_HDI_General_Insurance_Quote",
  "mx_HDFC_Ergo_General_Insurance_Quote",
];

export const Future_Generali_India_Insurance_Quote =
  "mx_Future_Generali_India_Insurance_Quote";

export const Magma_HDI_General_Insurance_Quote =
  "mx_Magma_HDI_General_Insurance_Quote";

export const Cholamandalam_MS_General_Insurance_Quote =
  "mx_Cholamandalam_MS_General_Insurance_Quote";

export const HDFC_ERGO_GENERAL_INSURANCE_QUOTE =
  "mx_HDFC_Ergo_General_Insurance_Quote";

export const Go_Digit_General_Insurance_Quote =
  "mx_Go_Digit_General_Insurance_Quote";

export const isHdfcErgoQuote = (quote = {}) => {
  const insurer = quote?.insurer || quote;
  const searchableText = [
    quote?.leadSchemaName,
    quote?.name,
    quote?.fullName,
    insurer?.leadSchemaName,
    insurer?.name,
    insurer?.fullName,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return searchableText.includes("hdfc");
};

export const isIciciLombardQuote = (quote = {}) => {
  const insurer = quote?.insurer || quote;
  const insurerId =
    insurer?.id ??
    quote?.insurerId ??
    quote?.insurer_id ??
    (typeof quote?.insurer === "number" ? quote.insurer : null);
  const searchableText = [
    quote?.leadSchemaName,
    quote?.name,
    quote?.fullName,
    insurer?.leadSchemaName,
    insurer?.name,
    insurer?.fullName,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return Number(insurerId) === 19 || searchableText.includes("icici");
};

export const WC_PROPOSAL = [
  "mx_Cholamandalam_MS_General_Insurance_Quote",
  "mx_Magma_HDI_General_Insurance_Quote",
  "mx_Go_Digit_General_Insurance_Quote",
  HDFC_ERGO_GENERAL_INSURANCE_QUOTE,
];

export const SessionItem = {
  PRODUCT: "_p",
  LEAD_ID: "_lsq_id",
  Opportunity_ID: "_opportunity_id",
  USER_UUID: "_u_uuid",
  COMPANY: "_cm",
  QUOTE: "_quote",
  L1_QUESTION: "_l1",
  LIMIT_OF_LIABILITY: "_lol",
  INDUSTRY: "_insty",
  ANNUAL_TURNOVER: "_ato",
  SELECTED_QUOTE_ITEM: "_s_q_i",
  SOLE_PROPRIETOR_DETAILS: "_sole_proprietor_details",
  ENQUIRY_ID: "_enq",
};

export const isValidQueryValue = (value) => {
  if (value === undefined || value === null) return false;

  const normalizedValue = String(value).trim().toLowerCase();
  return (
    normalizedValue !== "" &&
    normalizedValue !== "null" &&
    normalizedValue !== "undefined"
  );
};

const parseSessionStorageItem = (item) => {
  if (typeof window === "undefined") return null;

  const value = sessionStorage?.getItem(item);
  if (!value) return null;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export const getStoredCompanyUuid = () => {
  const storageCandidates = [
    parseSessionStorageItem("_company"),
    parseSessionStorageItem("currentClient"),
    parseSessionStorageItem(SessionItem.COMPANY),
  ];

  const matchedCompany = storageCandidates.find((item) =>
    isValidQueryValue(item?.company_uuid || item?.companyUuid)
  );

  return matchedCompany?.company_uuid || matchedCompany?.companyUuid || "";
};

export const resolveCompanyUuid = (...values) => {
  const validValue = values.find(isValidQueryValue);
  return validValue || getStoredCompanyUuid();
};

export const getStoredQuoteUuid = () => {
  const storageCandidates = [
    parseSessionStorageItem(SessionItem.QUOTE),
    parseSessionStorageItem("_selected_quote"),
    parseSessionStorageItem(SessionItem.SELECTED_QUOTE_ITEM),
  ];

  const matchedQuote = storageCandidates.find((item) =>
    isValidQueryValue(item?.quote_uuid || item?.quoteUuid)
  );

  return matchedQuote?.quote_uuid || matchedQuote?.quoteUuid || "";
};

export const resolveQuoteUuid = (...values) => {
  const validValue = values.find(isValidQueryValue);
  return validValue || getStoredQuoteUuid();
};

export const saveQuoteSession = (quoteDetails) => {
  if (!isValidQueryValue(quoteDetails?.quote_uuid || quoteDetails?.quoteUuid)) {
    return;
  }

  sessionStorage?.setItem(SessionItem.QUOTE, JSON.stringify(quoteDetails));
};

export const clearQuoteSession = () => {
  sessionStorage?.removeItem(SessionItem.QUOTE);
};

export const PAYMENT_STATUS = {
  LOADING: "loading",
  SUCCESS: "Success",
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  FAILED: "Failed",
};

export const SINGED_DOCUMENT_TYPE = {
  QUOTE: "Quote",
  MANDATE_LETTER: "Mandate Letter",
};

//  COMPANY: {
//   company_id, companyName, company_uuid;
// }

export const saveSessionStorage = (item, value) => {
  sessionStorage?.setItem(item, JSON.stringify(value));
};

export const clearSessionStorage = (item) => {
  sessionStorage?.removeItem(item);
};

// delete session storage item
export const removeSessionStorage = (item) => {
  sessionStorage.removeItem(item);
};

export const getSessionStorage = (item) => {
  const value = sessionStorage?.getItem(item);
  if (value && JSON.parse(value)) return JSON.parse(value);
  else null;
};

export function validateEmail(email) {
  if (!email || typeof email !== "string") return false;

  const trimmedEmail = email.trim();
  const emailRegex = /^[A-Za-z0-9._%+-]+@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/;

  if (!emailRegex.test(trimmedEmail)) return false;

  const [localPart, domain] = trimmedEmail.split("@");

  if (
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..")
  ) {
    return false;
  }

  return domain
    .split(".")
    .every((part) => part && !part.startsWith("-") && !part.endsWith("-"));
}
