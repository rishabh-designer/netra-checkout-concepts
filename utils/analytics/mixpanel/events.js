import { identifyMixpanelUser, trackMixpanelEvent } from "./client";
import {
  getCampaignParams,
  getCompanyProperties,
  getDeviceType,
  getInsurerProperties,
  getLeadContactProperties,
  getOsType,
  getOtpProperties,
  getPaymentProperties,
  getProductProperties,
  getQuestionAnswerProperties,
  getQuoteDetailsProperties,
  getQuoteSelectedProperties,
} from "./helpers";

export const MIXPANEL_EVENTS = {
  HOMEPAGE_VIEWED: "Homepage_Visited",
  CAREER_PAGE_CLICKED: "Career_Page_Clicked",
  PRODUCT_SELECTED: "Product_Selected",
  LEAD_DETAILS_PAGE_VISITED: "Product_Landing_Page_Visited",
  LEAD_DETAILS_SUBMITTED: "Lead_Details_Submitted",
  BUSINESS_NAME_PAGE_VISITED: "Business_Name_Step_Visited",
  BUSINESS_NAME_SUBMITTED: "Business_Name_Submitted",
  BUSINESS_DETAILS_VISITED: "L1_Step_Visited",
  BUSINESS_DETAILS_SUBMITTED: "L1_Step_Submitted",
  OTP_VERIFIED_SCREEN_VIEWED: "OTP_Step_Visited",
  OTP_ENTERED: "OTP_Step_Submitted",
  VIEW_QUOTE_PAGE_VIEWED: "Quote_Page_Visited",
  VIEW_QUOTE_PAGE_L1_EDIT_CLICK: "Quote_Page_L1_Edit_Click",
  VIEW_QUOTE_PAGE_EDITED: "Quote_Page_L1_Edited",
  QUOTE_SELECTED: "Quote_Selected",
  L2_QUESTIONS_VIEWED: "L2_Step_Viewed",
  L2_QUESTIONS_SUBMITTED: "L2_Step_Submitted",
  POLICY_DETAILS_PAGE_VISITED: "User_Details_Step_Visited",
  POLICY_DETAILS_PAGE_SUBMITTED: "User_Details_Step_Submitted",
  PROJECT_DETAILS_STEP_VISITED: "Project_Details_Step_Visited",
  PROJECT_DETAILS_STEP_SUBMITTED: "Project_Details_Step_Submitted",
  COMPANY_DETAILS_REVIEWED: "Company_Details_Step_Submitted",
  COMPANY_DETAILS_STEP_VISITED: "Company_Details_Step_Visited",
  SOLE_PROPS_STEP_VISITED: "Sole_Props_Step_Visited",
  SOLE_PROPS_STEP_SUBMITTED: "Sole_Props_Step_Submitted",
  KYC_COMPLETED: "KYC_Step_Submitted",
  KYC_STEP_VISITED: "KYC_Step_Visited",
  REVIEW_DETAILS: "Review_Step_Submitted",
  REVIEW_STEP_VISITED: "Review_Step_Visited",
  PAYMENT_COMPLETED: "Payment_Status_Page_Visited",
  THANK_YOU_VISITED: "Thank_You_Visited",
  THANK_YOU_PAGE_ACTION: "Thankyou_Page_Actions",
  CALL_BK_EXPERT_CLICK: "Call_BK_Expert_Click",
  API_FAILED: "API Failed",
  DASHBOARD_LOGIN_PAGE_VISITED: "Login Page Visited",
  DASHBOARD_LOGIN: "Login",
  DASHBOARD_OTP_PAGE_VISITED: "OTP Page Visited",
  DASHBOARD_OTP_SUBMITTED: "OTP Submitted",
  DASHBOARD_OTP_VERIFIED: "OTP Verified",
  DASHBOARD_OTP_VERIFICATION_FAILED: "OTP Verification Failed",
  DASHBOARD_VISITED: "Dashboard Visited",
  BIMA_SALAAH_DASHBOARD_CLICKED: "Bima Salaah Dashboard Clicked",
  BIMA_SALAAH_DASHBOARD_SUBMITTED: "Bima Salaah Dashboard Submitted",
  BIMA_SALAAH_DASHBOARD_SUBMISSION_SUCCESS:
    "Bima Salaah Dashboard Submission Success",
  TALK_TO_EXPERT_CLICKED: "Talk To Expert Clicked",
  CONTACT_SUPPORT_OPTION: "Contact Support Option",
  CONTACT_SUPPORT_SUBMITTED: "Contact Support Submitted",
  POLICY_PAGE_VISITED: "Policy Page Visited",
  POLICY_DETAILS_VISITED: "Policy Details Visited",
  DOWNLOAD_POLICY_DOCUMENT: "Download Policy Document",
  CONTACT_SUPPORT_CLICKED: "Contact Support Clicked",
  RENEWAL_CTA_CLICKED: "Renewal CTA Clicked",
  MARINE_DECLARATION_CTA_CLICKED: "Marine Declaration CTA Clicked",
  MARINE_DECLARATION_TEMPLATE_DOWNLOADED:
    "Marine Declaration Template Downloaded",
  MARINE_DECLARATION_UPLOADED: "Marine Declaration Uploaded",
  MARINE_DECLARATION_SUBMISSION: "Marine Declaration Submission",
  MARINE_DECLARATION_SUBMISSION_SUCCESS:
    "Marine Declaration Submission Success",
  LOCATION_MANAGER_CTA_CLICKED: "Location Manager CTA Clicked",
  LOCATION_MANAGER_OPTION_SELECTED: "Location Manager Option Selected",
  LOCATION_MANAGER_DETAILS_SUBMITTED: "Location Manager Details Submitted",
  LOCATION_MANAGER_SUBMISSION_SUCCESS: "Location Manager Submission Success",
  CLAIM_PAGE_VISITED: "Claim Page Visited",
  CLAIM_REQUEST_CTA_CLICKED: "Claim Request CTA Clicked",
  CLAIM_FORM_SUBMITTED: "Claim Form Submitted",
  CLAIM_SUBMISSION_SUCCESS: "Claim Submission Success",
  REQUEST_PAGE_VISITED: "Request Page Visited",
  REQUEST_CTA_CLICKED: "Request CTA Clicked",
  REQUEST_FORM_SUBMITTED: "Request Form Submitted",
  REQUEST_SUBMISSION_SUCCESS: "Request Submission Success",
  OTHER_BROKERS_POLICY_PAGE_VISITED: "Other Brokers Policy Page Visited",
  OTHER_BROKERS_UPLOAD_CTA_CLICKED: "Other Brokers Upload CTA Clicked",
  OTHER_BROKERS_DOCUMENT_UPLOADED: "Other Brokers Document Uploaded",
  OTHER_BROKERS_SUBMISSION: "Other Brokers Submission",
  OTHER_BROKERS_SUBMISSION_SUCCESS: "Other Brokers Submission Success",
  BUY_NOW_PRODUCT_CLICKED: "Buy Now Product Clicked",
  GET_HELP_CLICKED: "Get Help Clicked",
  PROFILE_PAGE_CTA_CLICKED: "Profile Page CTA Clicked",
  LOGOUT_CLICKED: "Logout Clicked",
  ADD_MEMBER_CTA_CLICKED: "Add Member CTA Clicked",
  ADD_MEMBER_FORM_SUBMITTED: "Add Member Form Submitted",
  ADD_MEMBER_SUCCESS: "Add Member Success",
  DEACTIVATE_MEMBER_CLICKED: "Deactivate Member Clicked",
  MANAGE_PERMISSIONS_CTA_CLICKED: "Manage Permissions CTA Clicked",
  COMPLIANCE_DOCUMENTS_PAGE_VISITED: "Compliance Documents Page Visited",
  PROPOSAL_DOCUMENTS_PAGE_VISITED: "Proposal Documents Page Visited",
  REPORT_DOCUMENTS_PAGE_VISITED: "Report Documents Page Visited",
  SIGN_YOUR_PROPOSAL_CTA_CLICKED: "Sign your Proposal CTA Clicked",
  SIGN_YOUR_QUOTE_CTA_CLICKED: "Sign your Quote CTA Clicked",
  SIGN_YOUR_PROPOSAL_OPTION_SELECTED:
    "Sign your Proposal Option Selected",
  SIGN_YOUR_QUOTE_ESIGN_SUBMITTED: "Sign your Quote ESign Submitted",
  SIGN_YOUR_QUOTE_ESIGN_SUCCESS: "Sign your Quote ESign Success",
  SIGN_YOUR_QUOTE_MANUAL_SIGN_SUBMITTED:
    "Sign your Quote Manual Sign Submitted",
  SIGN_YOUR_QUOTE_MANUAL_SIGN_SUCCESS:
    "Sign your Quote Manual Sign Success",
  SIGN_MANDATE_CTA_CLICKED: "Sign Mandate CTA Clicked",
  SIGN_MANDATE_OPTION_SUBMITTED: "Sign Mandate Option Submitted",
  SIGN_MANDATE_ESIGN_SUBMITTED: "Sign Mandate ESign Submitted",
  SIGN_MANDATE_ESIGN_SUCCESS: "Sign Mandate ESign Success",
  SIGN_MANDATE_MANUAL_SIGN_SUBMITTED: "Sign Mandate Manual Sign Submitted",
  SIGN_MANDATE_MANUAL_SIGN_SUCCESS: "Sign Mandate Manual Sign Success",
  FILL_PROPOSAL_FORM_CTA_CLICKED: "Fill Proposal Form CTA Clicked",
  FILL_PROPOSAL_FORM_PAGE_VISITED: "Fill Proposal Form Page Visited",
  FILL_PROPOSAL_FORM_SECTION_SUBMITTED:
    "Fill Proposal Form Section Submitted",
  FILL_PROPOSAL_FORM_FINAL_SUBMITTED:
    "Fill Proposal Form Final Submitted",
  DOWNLOAD_DOCUMENTS_CTA_CLICKED: "Download Documents CTA Clicked",
  LIABILITY_ASSESSMENT_CTA_CLICKED: "Liability Assessment CTA Clicked",
  BIMA_NETRA_MOBILE_STEP_VIEWED: "Bima Netra Mobile Step Viewed",
  BIMA_NETRA_SEND_OTP_CLICKED: "Bima Netra Send OTP Clicked",
  BIMA_NETRA_OTP_STEP_VIEWED: "Bima Netra OTP Step Viewed",
  BIMA_NETRA_OTP_RESEND_CLICKED: "Bima Netra OTP Resend Clicked",
  BIMA_NETRA_VERIFY_OTP_CLICKED: "Bima Netra Verify OTP Clicked",
  BIMA_NETRA_COMPANY_STEP_VIEWED: "Bima Netra Company Step Viewed",
  BIMA_NETRA_COMPANY_CONTINUE_CLICKED:
    "Bima Netra Company Continue Clicked",
  BIMA_NETRA_COMPANY_DETAILS_STEP_VIEWED:
    "Bima Netra Company Details Step Viewed",
  BIMA_NETRA_COMPANY_DETAILS_CONTINUE_CLICKED:
    "Bima Netra Company Details Continue Clicked",
  BIMA_NETRA_BACK_CLICKED: "Bima Netra Back Clicked",
  BIMA_NETRA_FLOW_CLOSED_CLICKED: "Bima Netra Flow Closed Clicked",
  BIMA_NETRA_RISKNOX_HANDOFF_INITIATED:
    "Bima Netra risknox Handoff Initiated",
  BIMA_NETRA_RISKNOX_HANDOFF_FAILED: "Bima Netra risknox Handoff Failed",
  PRODUCT_FORM_CYBER_TOOL_INTERESTED:
    "Product Form Cyber Tool Interested",
};

export const MIXPANEL_JOURNEY_TYPES = {
  PRICING_WITH_BUYING_JOURNEY: "Quote with pricing + Buying journey",
  PRICING_ONLY: "Quote with pricing only",
  GET_QUOTE: 'Quote with "Get Quote"',
};

export const MIXPANEL_THANK_YOU_ACTIONS = {
  GET_PAYMENT_LINK: 'Click on "Get payment Link"',
  NEED_HELP_MAIL: "Click on Need help: Mail",
  NEED_HELP_WHATSAPP: "Click on Need help: Whatsapp Us",
  NEED_HELP_CALL: "Click on Need help: Call us",
  RATE_EXPERIENCE: 'Click on "Rate your experience"',
  OTHER_QUOTES_SELECTED: 'Count of "Other quotes for this policy" selected',
  SPEAK_TO_EXPERT: 'Click on "Speak to an Expert"',
};

export const MIXPANEL_CTA_NAMES = {
  CALL_BIMAKAVACH_EXPERT: 'Call BimaKavach Expert',
  EMAIL_QUOTE: "Email Quote",
  MOBILE_9036554785: "90365-54785",
};

const SHOULD_TRACK_DASHBOARD_VISITED_PAGE_EVENTS = true;
const DASHBOARD_VISITED_PAGE_EVENTS = new Set([
  MIXPANEL_EVENTS.DASHBOARD_VISITED,
  MIXPANEL_EVENTS.POLICY_PAGE_VISITED,
  MIXPANEL_EVENTS.POLICY_DETAILS_VISITED,
  MIXPANEL_EVENTS.CLAIM_PAGE_VISITED,
  MIXPANEL_EVENTS.REQUEST_PAGE_VISITED,
]);

// Page-view events
export const trackHomepageViewed = () => {
  trackMixpanelEvent(MIXPANEL_EVENTS.HOMEPAGE_VIEWED, {
    ...getCampaignParams(),
    device_type: getDeviceType(),
    "OS type": getOsType(),
  });
};

export const trackCareerPageClicked = () => {
  trackMixpanelEvent(MIXPANEL_EVENTS.CAREER_PAGE_CLICKED, {
    action: 'Clicks on "Career Page"',
  });
};

// Product discovery and navigation events
export const trackProductSelected = (product, selectionSource) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.PRODUCT_SELECTED, {
    ...getProductProperties(product),
    selection_source: selectionSource || "",
  });
};

// Product lead-form events
export const trackLeadDetailsPageVisited = (product, fallbackProductId) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.LEAD_DETAILS_PAGE_VISITED, {
    ...getProductProperties(product, fallbackProductId),
  });
};

export const trackBusinessNamePageVisited = (product, fallbackProductId) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.BUSINESS_NAME_PAGE_VISITED, {
    ...getProductProperties(product, fallbackProductId),
  });
};

export const trackLeadDetailsSubmitted = ({
  user,
  lead,
  product,
  fallbackProductId,
}) => {
  identifyMixpanelUser(user);
  trackMixpanelEvent(MIXPANEL_EVENTS.LEAD_DETAILS_SUBMITTED, {
    ...getLeadContactProperties(lead),
    ...getProductProperties(product, fallbackProductId),
    ...getCampaignParams(),
  });
};

export const trackProductFormCyberToolInterested = ({
  interested = false,
  user,
  lead,
} = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.PRODUCT_FORM_CYBER_TOOL_INTERESTED, {
    Value: interested ? "yes" : "no",
    Page: typeof window !== "undefined" ? window.location.href : "",
    "User ID": user?.id,
    "User Name": user?.name || lead?.name,
    "Phone Number": user?.mobile || lead?.mobile,
    Email: user?.email || lead?.email,
  });
};

export const trackBusinessNameSubmitted = ({
  company,
  user,
  product,
  lead,
}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.BUSINESS_NAME_SUBMITTED, {
    ...getLeadContactProperties(lead),
    ...getCompanyProperties(company, user),
    ...getProductProperties(product),
  });
};

// L1 business-detail question events
export const trackBusinessDetailsVisited = (product) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.BUSINESS_DETAILS_VISITED, {
    ...getProductProperties(product),
  });
};

export const trackBusinessDetailsSubmitted = ({
  product,
  questionAnswers,
  sectionNumber,
  formId,
}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.BUSINESS_DETAILS_SUBMITTED, {
    ...getProductProperties(product),
    ...(sectionNumber ? { "Section Number": sectionNumber } : {}),
    ...(formId ? { "Form ID": formId } : {}),
    ...getQuestionAnswerProperties(questionAnswers),
  });
};

// OTP events
export const trackOtpVerifiedScreenViewed = (otp = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.OTP_VERIFIED_SCREEN_VIEWED, {
    ...getOtpProperties(otp),
  });
};

export const trackOtpSendClicked = (otp = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.OTP_ENTERED, {
    action: "Click on OTP Send",
    ...getOtpProperties(otp),
  });
};

export const trackOtpEntered = (otp = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.OTP_ENTERED, {
    ...getOtpProperties(otp),
  });
};

// Quote listing and edit events
export const trackViewQuotePageViewed = ({
  product,
  quotes,
  noQuotes,
  quoteUuid,
}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.VIEW_QUOTE_PAGE_VIEWED, {
    ...getProductProperties(product),
    ...getQuoteDetailsProperties({ quotes, noQuotes, quoteUuid }),
  });
};

export const trackViewQuotePageL1EditClick = ({ quoteUuid = "" } = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.VIEW_QUOTE_PAGE_L1_EDIT_CLICK, {
    "Quote UUID": quoteUuid,
  });
};

export const trackViewQuotePageEdited = ({
  product,
  newAnswers = [],
}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.VIEW_QUOTE_PAGE_EDITED, {
    ...getProductProperties(product),
    ...getQuestionAnswerProperties(newAnswers),
  });
};

export const trackQuoteSelected = ({
  product,
  quote,
}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.QUOTE_SELECTED, {
    ...getProductProperties(product),
    ...getQuoteSelectedProperties(quote),
  });
};

// L2 and policy-detail question events
export const trackL2QuestionsViewed = ({ product, insurer } = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.L2_QUESTIONS_VIEWED, {
    ...getProductProperties(product),
    ...getInsurerProperties(insurer),
  });
};

export const trackL2QuestionsSubmitted = ({
  product,
  insurer,
  questionAnswers,
}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.L2_QUESTIONS_SUBMITTED, {
    ...getProductProperties(product),
    ...getInsurerProperties(insurer),
    ...getQuestionAnswerProperties(questionAnswers),
  });
};

export const trackPolicyDetailsPageVisited = ({ quoteUuid = "" } = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.POLICY_DETAILS_PAGE_VISITED, {
    "Quote UUID": quoteUuid,
  });
};

export const trackPolicyDetailsPageSubmitted = ({
  quoteUuid = "",
  details = {},
}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.POLICY_DETAILS_PAGE_SUBMITTED, {
    "Quote UUID": quoteUuid,
    ...details,
  });
};

export const trackProjectDetailsStepVisited = ({ quoteUuid = "" } = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.PROJECT_DETAILS_STEP_VISITED, {
    "Quote UUID": quoteUuid,
  });
};

export const trackProjectDetailsStepSubmitted = ({
  quoteUuid = "",
  details = {},
}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.PROJECT_DETAILS_STEP_SUBMITTED, {
    "Quote UUID": quoteUuid,
    ...details,
  });
};

export const trackCompanyDetailsStepVisited = ({ quoteUuid = "" } = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.COMPANY_DETAILS_STEP_VISITED, {
    "Quote UUID": quoteUuid,
  });
};

export const trackCompanyDetailsReviewed = ({ quoteUuid = "", details = {} }) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.COMPANY_DETAILS_REVIEWED, {
    "Quote UUID": quoteUuid,
    ...details,
  });
};

export const trackSolePropsStepVisited = ({ quoteUuid = "" } = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.SOLE_PROPS_STEP_VISITED, {
    "Quote UUID": quoteUuid,
  });
};

export const trackSolePropsStepSubmitted = ({
  quoteUuid = "",
  details = {},
}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.SOLE_PROPS_STEP_SUBMITTED, {
    "Quote UUID": quoteUuid,
    ...details,
  });
};

// Purchase-flow events
export const trackKycStepVisited = ({ quoteUuid = "" } = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.KYC_STEP_VISITED, {
    "Quote UUID": quoteUuid,
  });
};

export const trackKycCompleted = ({
  quoteUuid = "",
  details = {},
} = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.KYC_COMPLETED, {
    "Quote UUID": quoteUuid,
    ...details,
  });
};

export const trackReviewStepVisited = (details = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.REVIEW_STEP_VISITED, details);
};

export const trackReviewDetails = ({ quoteItemUuid = "" } = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.REVIEW_DETAILS, {
    "Quote Item UUID": quoteItemUuid,
  });
};

export const trackPaymentCompleted = (payment = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.PAYMENT_COMPLETED, {
    ...getPaymentProperties(payment),
  });
};

// Thank-you page events for pricing-only and get-quote journeys.
export const trackThankYouVisited = (product) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.THANK_YOU_VISITED, {
    ...getProductProperties(product),
  });
};

export const trackThankYouPageAction = ({
  action = "",
  journeyType = "",
  otherQuotesSelectedCount = 0,
} = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.THANK_YOU_PAGE_ACTION, {
    Action: action,
    "Journey Type": journeyType,
    'Count of "Other quotes for this policy" selected':
      otherQuotesSelectedCount,
  });
};

export const trackCallBkExpertClick = ({ user } = {}) => {
  trackMixpanelEvent(MIXPANEL_EVENTS.CALL_BK_EXPERT_CLICK, {
    "Page URL": typeof window !== "undefined" ? window.location.href : "",
    "User ID": user?.id,
    "User Name": user?.name,
    "Company ID": user?.company_id,
  });
};

const trackBimaNetraEvent = (eventName, properties = {}) =>
  trackMixpanelEvent(eventName, {
    "Page URL": typeof window !== "undefined" ? window.location.href : "",
    ...properties,
  });

export const trackLiabilityAssessmentCtaClicked = (properties = {}) =>
  trackBimaNetraEvent(
    MIXPANEL_EVENTS.LIABILITY_ASSESSMENT_CTA_CLICKED,
    properties,
  );

export const trackBimaNetraMobileStepViewed = (properties = {}) =>
  trackBimaNetraEvent(MIXPANEL_EVENTS.BIMA_NETRA_MOBILE_STEP_VIEWED, properties);

export const trackBimaNetraSendOtpClicked = (properties = {}) =>
  trackBimaNetraEvent(MIXPANEL_EVENTS.BIMA_NETRA_SEND_OTP_CLICKED, properties);

export const trackBimaNetraOtpStepViewed = (properties = {}) =>
  trackBimaNetraEvent(MIXPANEL_EVENTS.BIMA_NETRA_OTP_STEP_VIEWED, properties);

export const trackBimaNetraOtpResendClicked = (properties = {}) =>
  trackBimaNetraEvent(MIXPANEL_EVENTS.BIMA_NETRA_OTP_RESEND_CLICKED, properties);

export const trackBimaNetraVerifyOtpClicked = (properties = {}) =>
  trackBimaNetraEvent(MIXPANEL_EVENTS.BIMA_NETRA_VERIFY_OTP_CLICKED, properties);

export const trackBimaNetraCompanyStepViewed = (properties = {}) =>
  trackBimaNetraEvent(MIXPANEL_EVENTS.BIMA_NETRA_COMPANY_STEP_VIEWED, properties);

export const trackBimaNetraCompanyContinueClicked = (properties = {}) =>
  trackBimaNetraEvent(
    MIXPANEL_EVENTS.BIMA_NETRA_COMPANY_CONTINUE_CLICKED,
    properties,
  );

export const trackBimaNetraCompanyDetailsStepViewed = (properties = {}) =>
  trackBimaNetraEvent(
    MIXPANEL_EVENTS.BIMA_NETRA_COMPANY_DETAILS_STEP_VIEWED,
    properties,
  );

export const trackBimaNetraCompanyDetailsContinueClicked = (properties = {}) =>
  trackBimaNetraEvent(
    MIXPANEL_EVENTS.BIMA_NETRA_COMPANY_DETAILS_CONTINUE_CLICKED,
    properties,
  );

export const trackBimaNetraBackClicked = (properties = {}) =>
  trackBimaNetraEvent(MIXPANEL_EVENTS.BIMA_NETRA_BACK_CLICKED, properties);

export const trackBimaNetraFlowClosedClicked = (properties = {}) =>
  trackBimaNetraEvent(MIXPANEL_EVENTS.BIMA_NETRA_FLOW_CLOSED_CLICKED, properties);

export const trackBimaNetraRisknoxHandoffInitiated = (properties = {}) =>
  trackBimaNetraEvent(
    MIXPANEL_EVENTS.BIMA_NETRA_RISKNOX_HANDOFF_INITIATED,
    properties,
  );

export const trackBimaNetraRisknoxHandoffFailed = (properties = {}) =>
  trackBimaNetraEvent(
    MIXPANEL_EVENTS.BIMA_NETRA_RISKNOX_HANDOFF_FAILED,
    properties,
  );

const getCurrentDashboardUserId = () => {
  if (typeof window === "undefined") return "";

  try {
    const storedClient = sessionStorage.getItem("currentClient");
    if (!storedClient) return "";
    return JSON.parse(storedClient)?.id || "";
  } catch {
    return "";
  }
};

const trackDashboardEvent = (eventName, properties = {}) => {
  if (
    !SHOULD_TRACK_DASHBOARD_VISITED_PAGE_EVENTS &&
    DASHBOARD_VISITED_PAGE_EVENTS.has(eventName)
  ) {
    return;
  }

  trackMixpanelEvent(eventName, properties);
};

const getRecommendationProductNames = (items = []) => {
  if (!Array.isArray(items)) return "";

  return items
    .map(
      (item) =>
        item?.product_data?.name ||
        item?.product_data?.productName ||
        item?.policy_name ||
        item?.name ||
        ""
    )
    .filter(Boolean)
    .join(", ");
};

export const trackApiFailed = ({
  user_id,
  api_name = "",
  error_message = "",
} = {}) => {
  trackDashboardEvent(MIXPANEL_EVENTS.API_FAILED, {
    user_id: user_id || getCurrentDashboardUserId(),
    api_name,
    error_message,
  });
};

export const trackDashboardLoginPageVisited = () => {
  trackDashboardEvent(MIXPANEL_EVENTS.DASHBOARD_LOGIN_PAGE_VISITED);
};

export const trackDashboardLogin = ({ mobile = "", email = "" } = {}) => {
  trackDashboardEvent(MIXPANEL_EVENTS.DASHBOARD_LOGIN, {
    Mobile: mobile,
    Email: email,
  });
};

export const trackDashboardOtpPageVisited = ({
  mobile = "",
  otp_uuid = "",
} = {}) => {
  trackDashboardEvent(MIXPANEL_EVENTS.DASHBOARD_OTP_PAGE_VISITED, {
    Mobile: mobile,
    otp_uuid,
  });
};

export const trackDashboardOtpSubmitted = ({
  otp_uuid = "",
  otp = "",
} = {}) => {
  trackDashboardEvent(MIXPANEL_EVENTS.DASHBOARD_OTP_SUBMITTED, {
    otp_uuid,
    otp,
  });
};

export const trackDashboardOtpVerified = ({ user_id = "" } = {}) => {
  trackDashboardEvent(MIXPANEL_EVENTS.DASHBOARD_OTP_VERIFIED, {
    user_id,
  });
};

export const trackDashboardOtpVerificationFailed = (response = {}) => {
  trackDashboardEvent(MIXPANEL_EVENTS.DASHBOARD_OTP_VERIFICATION_FAILED, {
    response,
  });
};

export const trackDashboardVisited = ({ user_id = "" } = {}) => {
  trackDashboardEvent(MIXPANEL_EVENTS.DASHBOARD_VISITED, {
    user_id: user_id || getCurrentDashboardUserId(),
  });
};

export const trackBimaSalaahDashboardClicked = ({ user_id = "" } = {}) =>
  trackDashboardEvent(MIXPANEL_EVENTS.BIMA_SALAAH_DASHBOARD_CLICKED, {
    user_id: user_id || getCurrentDashboardUserId(),
  });

export const trackBimaSalaahDashboardSubmitted = ({
  user_id = "",
  company_id = "",
  about = "",
} = {}) =>
  trackDashboardEvent(MIXPANEL_EVENTS.BIMA_SALAAH_DASHBOARD_SUBMITTED, {
    user_id: user_id || getCurrentDashboardUserId(),
    company_id,
    about,
  });

export const trackBimaSalaahDashboardSubmissionSuccess = ({
  user_id = "",
  response = {},
} = {}) =>
  trackDashboardEvent(
    MIXPANEL_EVENTS.BIMA_SALAAH_DASHBOARD_SUBMISSION_SUCCESS,
    {
      user_id: user_id || getCurrentDashboardUserId(),
      "Good To Have Product Name": getRecommendationProductNames(
        response?.good_to_have
      ),
      "Must Have Product Name": getRecommendationProductNames(
        response?.must_have
      ),
    }
  );

export const trackTalkToExpertClicked = ({ user_id = "", page_url = "" } = {}) =>
  trackDashboardEvent(MIXPANEL_EVENTS.TALK_TO_EXPERT_CLICKED, {
    user_id: user_id || getCurrentDashboardUserId(),
    page_url:
      page_url || (typeof window !== "undefined" ? window.location.href : ""),
  });

export const trackContactSupportOption = ({ user_id = "", type = "" } = {}) =>
  trackDashboardEvent(MIXPANEL_EVENTS.CONTACT_SUPPORT_OPTION, {
    user_id: user_id || getCurrentDashboardUserId(),
    Type: type,
  });

export const trackContactSupportSubmitted = ({
  user_id = "",
  details = {},
} = {}) =>
  trackDashboardEvent(MIXPANEL_EVENTS.CONTACT_SUPPORT_SUBMITTED, {
    user_id: user_id || getCurrentDashboardUserId(),
    details,
  });

export const trackPolicyPageVisited = ({ user_id = "" } = {}) =>
  trackDashboardEvent(MIXPANEL_EVENTS.POLICY_PAGE_VISITED, {
    user_id: user_id || getCurrentDashboardUserId(),
  });

export const trackPolicyDetailsVisited = ({
  user_id = "",
  policy_id = "",
} = {}) =>
  trackDashboardEvent(MIXPANEL_EVENTS.POLICY_DETAILS_VISITED, {
    user_id: user_id || getCurrentDashboardUserId(),
    policy_id,
  });

export const trackDownloadPolicyDocument = ({
  user_id = "",
  policy_id = "",
  policy_copy_url = "",
} = {}) =>
  trackDashboardEvent(MIXPANEL_EVENTS.DOWNLOAD_POLICY_DOCUMENT, {
    user_id: user_id || getCurrentDashboardUserId(),
    policy_id,
    policy_copy_url,
  });

export const trackContactSupportClicked = ({
  user_id = "",
  policy_id = "",
} = {}) =>
  trackDashboardEvent(MIXPANEL_EVENTS.CONTACT_SUPPORT_CLICKED, {
    user_id: user_id || getCurrentDashboardUserId(),
    policy_id,
  });

export const trackDashboardCta = (eventName, properties = {}) =>
  trackDashboardEvent(eventName, {
    user_id: properties.user_id || getCurrentDashboardUserId(),
    ...properties,
  });
