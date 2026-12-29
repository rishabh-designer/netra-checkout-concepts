export const getDeviceType = () => {
  if (typeof window === "undefined") return "";

  const width = window.innerWidth;
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
};

export const getOsType = () => {
  if (typeof window === "undefined") return "";

  const userAgent = window.navigator.userAgent || "";
  if (/windows/i.test(userAgent)) return "Windows";
  if (/android/i.test(userAgent)) return "Android";
  if (/iphone|ipad|ipod/i.test(userAgent)) return "iOS";
  if (/mac/i.test(userAgent)) return "Mac OS";
  if (/linux/i.test(userAgent)) return "Linux";

  return "Unknown";
};

export const getCampaignParams = () => {
  if (typeof window === "undefined") {
    return {};
  }

  const params = new URLSearchParams(window.location.search);

  return removeEmptyMixpanelProperties({
    source: params.get("utm_source") || "",
    campaign: params.get("utm_campaign") || "",
    medium: params.get("utm_medium") || "",
    content: params.get("utm_content") || "",
    term: params.get("utm_term") || "",
    gclid: params.get("gclid") || "",
  });
};

const cleanMixpanelValue = (value) => {
  if (Array.isArray(value)) {
    const cleanedValues = value
      .flat(Infinity)
      .map((item) => cleanMixpanelValue(item))
      .filter(Boolean);

    if (cleanedValues.length === 0) return "";
    if (cleanedValues.length === 1) return cleanedValues[0];

    return cleanedValues.join(", ");
  }

  if (value === null || value === undefined) return "";

  const stringValue = String(value).trim();
  if (!stringValue || stringValue === "0") return "";

  return stringValue;
};

export const removeEmptyMixpanelProperties = (properties = {}) =>
  Object.entries(properties).reduce((cleanedProperties, [key, value]) => {
    if (value === null || value === undefined || value === "") {
      return cleanedProperties;
    }

    return {
      ...cleanedProperties,
      [key]: value,
    };
  }, {});

// Standard product payload used by every product_selected-style event.
export const getProductProperties = (product = {}, fallbackProductId = "") => ({
  "Product ID": cleanMixpanelValue(
    typeof product === "object" ? product?.id || fallbackProductId : product
  ),
  "Product Name": product?.name || product?.title || "",
  "Product Group":
    product?.productGroup?.name || product?.productGroupName || "",
});

// Standard contact payload for lead-form events.
export const getLeadContactProperties = (lead = {}) => ({
  Name: lead.name || "",
  Email: lead.email || "",
  Mobile: lead.mobile || "",
});

export const getCompanyProperties = (company = {}, user = {}) => ({
  "Company Name": company.companyName || company.name || "",
  "Company ID": company.id || company.company_id || "",
  "User ID": user.id || user.userId || "",
});

export const getInsurerProperties = (insurer = {}) => ({
  "Insurer ID": cleanMixpanelValue(insurer.id || insurer.insurer_id),
  "Insurer Name": insurer.insurerName || insurer.fullName || insurer.name || "",
});

export const getQuestionAnswerProperties = (questionAnswers = []) => {
  if (!Array.isArray(questionAnswers)) return {};

  return questionAnswers.reduce((properties, item) => {
    const questionLabel =
      item.questionLabel ||
      item.label ||
      item.question?.questionLabel ||
      item.question?.question ||
      "";
    const answerText = cleanMixpanelValue(item.answerText ?? item.answer ?? "");

    if (!questionLabel || !answerText) return properties;

    return {
      ...properties,
      [questionLabel]: answerText,
    };
  }, {});
};

export const getOtpProperties = ({
  mobile = "",
  quoteUuid = "",
  otpUuid = "",
  otp = "",
  retryCount = 0,
  invalidOtpAttempts = 0,
  otpSentAt = null,
  otpEnteredAt = null,
} = {}) => {
  const sentTime = otpSentAt ? new Date(otpSentAt).getTime() : null;
  const enteredTime = otpEnteredAt ? new Date(otpEnteredAt).getTime() : null;
  const timeToEnterOtpSeconds =
    sentTime && enteredTime && enteredTime >= sentTime
      ? Math.round((enteredTime - sentTime) / 1000)
      : null;

  return {
    Mobile: mobile,
    quote_uuid: quoteUuid,
    otp_uuid: otpUuid,
    otp,
    "Retry count": retryCount,
    "Invalid OTP attempts": invalidOtpAttempts,
    "OTP sent at": otpSentAt || "",
    "OTP entered at": otpEnteredAt || "",
    "Time between OTP send and entered (seconds)": timeToEnterOtpSeconds,
  };
};

const getQuoteInsurerName = (quote = {}) =>
  quote.insurerName || quote.insurer?.fullName || quote.fullName || "";

const getQuotePremium = (quote = {}) =>
  quote.premium || quote.price || quote.premiumAmount || "";

const getQuoteAvailability = (quote = {}) =>
  quote.isImmediatePurchaseAvailable
    ? "Immediate Available"
    : "Not Available";

export const getQuoteDetailsProperties = ({
  quotes = [],
  noQuotes = [],
  quoteUuid = "",
} = {}) => ({
  "Quote UUID": quoteUuid,
  "Total Quote Count": quotes.length + noQuotes.length,
  "No Quote Count": noQuotes.length,
  ...quotes.reduce((properties, quote, index) => {
    const premium = getQuotePremium(quote);
    const insurerName = getQuoteInsurerName(quote);

    return {
      ...properties,
      [`Quote ${index + 1}`]: `${insurerName} - ${premium}/- ${getQuoteAvailability(quote)}`,
    };
  }, {}),
});

export const getQuoteSelectedProperties = (quote = {}) => ({
  "Insurer ID": cleanMixpanelValue(quote.insurer?.id || quote.id),
  "Insurer Name": getQuoteInsurerName(quote),
  Premium: cleanMixpanelValue(getQuotePremium(quote)),
  "Gross Premium": getQuotePremium(quote)
    ? cleanMixpanelValue((Number(getQuotePremium(quote)) * 1.18).toFixed(2))
    : "",
  "Immediate Available": quote.isImmediatePurchaseAvailable ? "yes" : "no",
});

export const getPaymentProperties = ({
  status = "",
  retryCount = 0,
  paymentId = "",
  orderId = "",
  fullUrl = "",
} = {}) => ({
  "Full URL": fullUrl,
  Status: status,
  "Retry count": retryCount,
  "Payment ID": paymentId,
  "Order ID": orderId,
});
