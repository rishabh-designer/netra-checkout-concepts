import { useContext, useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "react-toastify";
import {
  clearQuoteSession,
  clearSessionStorage,
  phoneNumberPattern,
  saveSessionStorage,
  removeSessionStorage,
  SessionItem,
  validateEmail,
} from "@/utils";
import {
  otpVerify,
  addClientAndSendOtp,
  saveUserCompany,
  clearTokens,
  storeTokens,
} from "@/services/clientService";
import { webgetQuoteGTM } from "@/utils/gtag";
import {
  trackBusinessNameSubmitted,
  trackBusinessNamePageVisited,
  trackLeadDetailsPageVisited,
  trackLeadDetailsSubmitted as trackMixpanelLeadDetailsSubmitted,
  trackProductFormCyberToolInterested,
  trackOtpEntered,
} from "@/utils/analytics/mixpanel";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";

const DEFAULT_PRODUCT = {
  id: 26,
  shortName: "HOME",
};

/**
 * Logic for the product lead form, shared by the classic form and BimaNetra:
 * contact details -> OTP -> business name, then the L1 questions or next page.
 *
 * Steps: isStepOneActive (details), neither (OTP), isStepTwoActive (company).
 * handleStepTwoContinue takes { name, value }, where value is a CIN/LLPIN for
 * an MCA company, the id of the user's own company, or "0" for a new name.
 *
 * @param {{
 *   setShowL1Question?: (show: boolean) => void,
 *   isEmailFieldHide?: boolean, isEmailOptional?: boolean,
 *   disableRedirect?: boolean, onEmptyQuoteSelection?: () => void,
 *   blogURL?: string, leadSource?: string,
 *   netraProduct?: string,
 * }} options
 */
export default function useLeadFlow({
  setShowL1Question,
  isEmailFieldHide = false,
  isEmailOptional = false,
  disableRedirect = false,
  onEmptyQuoteSelection,
  blogURL,
  leadSource,
  netraProduct,
} = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    URL_NEXT,
    currentProduct,
    setEmailSent,
    setCurrentClientId,
    setLeadId,
    leadId,
    // getProductId,
    currentClient,
    setCurrentClient,
    setOtpUuid,
    otpUuid,
    setBusinessSelectValue,
    updateSearchParam,
    setSelectedInsurer,
    setInsurerQuoteDetails,
    setInsurerQuote,
    setInsurerNoQuotes,
  } = useContext(StateContext);
  const {
    getL1QuestionsByProductIdAPI,
    getL1AnswerAPI,
    setL1Answer,
    setFormL1AnswerData,
    setFormL1AnswerDataNonSectionWise,
    sectionWiseQuestion,
    L1QuestionList,
  } = useContext(L1QuestionContext);
  const leadDetailsPageTracked = useRef(false);
  const businessNamePageTracked = useRef(false);
  const leadDetailsSubmittedTracked = useRef(false);
  const otpSentAt = useRef(null);
  const invalidOtpAttempts = useRef(0);
  const retryCount = useRef(0);
  const [showCompanyInput, setShowCompanyInput] = useState(false);
  const [wrongOtp, setWrongOtp] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState(/** @type {Record<string, string>} */ ({}));
  const [isValid, setIsValid] = useState({});
  const [isStepOneActive, setStepOneActive] = useState(
    currentClient?.id ? false : true
  );
  const [isStepTwoActive, setStepTwoActive] = useState(
    currentClient?.id ? true : false
  );
  const [companyValue, setCompanyValue] = useState(
    /** @type {{ name?: string, value?: string | number } | null} */ (null)
  );
  const [wantCyberRiskTools, setWantCyberRiskTools] = useState(false);

  const [formState, setFormData] = useState({
    name: currentClient?.name || "",
    phoneNumber: currentClient?.mobile || "",
    companyName: "",
    emailAddress: currentClient?.email || "",
    otp: "",
    website: "",
  });
  const formData = formState;

  /** Sets and validates a field: phone digits only, names in title case. */
  const setField = (name, value) => {
    let newValue = value;
    let updatedFormData = { ...formData };

    if (name === "phoneNumber") {
      newValue = value[0] === "0" ? value.substring(1) : value;
      // Allow only numbers and restrict to 10 digits
      newValue = newValue.replace(/\D/g, "").slice(0, 10);
      updatedFormData[name] = newValue;
    } else if (name === "name") {
      // Allow only letters and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, "");
      // Capitalize first letter of each word but keep spaces
      newValue = newValue
        .split(" ")
        .map((word) =>
          word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : ""
        )
        .join(" ");
      updatedFormData[name] = newValue;
    } else {
      updatedFormData[name] = newValue;
    }

    // Validate the field
    const error = isValidation(name, newValue);

    setFormData(updatedFormData);
    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: error,
    }));
    setIsValid({ ...isValid, [name]: !error });
  };

  const handleChange = (e) => setField(e.target.name, e.target.value);

  useEffect(() => {
    // if (pathname) getProductId(pathname);

    setL1Answer([]);
    setSelectedInsurer({});
    setFormL1AnswerData({});
    setFormL1AnswerDataNonSectionWise({});
  }, [pathname]);

  useEffect(() => {
    if (!isStepOneActive || leadDetailsPageTracked.current) return;

    trackLeadDetailsPageVisited(currentProduct, DEFAULT_PRODUCT.id);
    leadDetailsPageTracked.current = true;
  }, [currentProduct, isStepOneActive]);

  useEffect(() => {
    if (!isStepTwoActive || businessNamePageTracked.current) return;

    trackBusinessNamePageVisited(currentProduct, DEFAULT_PRODUCT.id);
    businessNamePageTracked.current = true;
  }, [currentProduct, isStepTwoActive]);

  const isValidation = (name, value) => {
    let error = "";

    if (name === "name") {
      if (!value.trim()) {
        error = "Name is required";
      } else if (value.trim().length < 3) {
        error = "Name must be at least 3 characters";
      }
    }

    if (name === "phoneNumber") {
      if (!value) {
        error = "Phone Number is required";
      } else if (value.length < 10 || value.length > 10) {
        error = "Phone Number should be 10 digits";
      } else if (phoneNumberPattern.test(value)) {
        error = "Phone Number should be starting with 5, 6, 7, 8 or 9";
      }
    }

    // isEmailOptional
    if (name === "emailAddress") {
      const trimmedValue = value.trim();

      if (!trimmedValue && !isEmailOptional) {
        error = "Email is required";
      } else if (trimmedValue && !validateEmail(trimmedValue)) {
        error = "Please enter valid email";
      }
    }

    if (name === "otp") {
      if (!value) {
        error = "OTP is required";
      } else if (value.length !== 6) {
        error = "OTP should be 6 digits";
      }
    }

    return error;
  };

  // `form` is postData's: its own call may carry details not yet in state.
  const trackLeadDetailsSubmittedOnce = (user, form = formData) => {
    if (leadDetailsSubmittedTracked.current) return;

    trackMixpanelLeadDetailsSubmitted({
      user,
      lead: {
        name: form.name,
        email: form.emailAddress.toLowerCase(),
        mobile: form.phoneNumber,
      },
      product: currentProduct,
      fallbackProductId: DEFAULT_PRODUCT.id,
    });
    trackProductFormCyberToolInterested({
      interested: wantCyberRiskTools,
      user,
      lead: {
        name: form.name,
        email: form.emailAddress.toLowerCase(),
        mobile: form.phoneNumber,
      },
    });
    leadDetailsSubmittedTracked.current = true;
  };

  /**
   * Saves the contact details (the lead). `given` overrides the form's fields
   * for this call, for a caller that took them outside this form (the
   * BimaNetra hero's name and number); they are kept in the form too.
   * @param {Event} [event]
   * @param {Partial<typeof formData>} [given]
   */
  const postData = async (event, given) => {
    event?.preventDefault();
    const formData = given ? { ...formState, ...given } : formState;
    if (given) setFormData(formData);

    // Real users never interact with this field. Autofill bots commonly do.
    if (formData.website) return;

    setLoading(true);

    setCurrentClient({});
    setCurrentClientId(null);
    setCompanyValue(null);
    clearTokens();

    let _errors = {};
    let isError = false;

    // Validate all fields using isValidation
    const fieldsToValidate = isEmailFieldHide
      ? ["name", "phoneNumber"]
      : ["name", "phoneNumber", "emailAddress"];
    fieldsToValidate.forEach((field) => {
      const error = isValidation(field, formData[field]);
      if (error) {
        _errors[field] = error;
        isError = true;
      }
    });

    if (isError) {
      setErrors(_errors);
      setLoading(false);
      return;
    } else {
      setErrors({});
    }

    const urlParams = new URL(window.location.href).searchParams;
    const utm_source = urlParams.get("utm_source") || "";
    const utm_campaign = urlParams.get("utm_campaign") || "";
    const utm_content = urlParams.get("utm_content") || "";
    const utm_medium = urlParams.get("utm_medium") || "";
    const utm_term = urlParams.get("utm_term") || "";
    const gclid = urlParams.get("gclid") || "";
    const loc_physical_ms = urlParams.get("loc_physical_ms") || urlParams.get("geo") || "";
    const device = urlParams.get("device") || "";

    let body = {
      name: formData.name.trim(),
      email: formData.emailAddress.trim().toLowerCase(),
      mobile: formData.phoneNumber,
      productId: currentProduct?.id ? currentProduct?.id : DEFAULT_PRODUCT.id,
      leadSource: leadSource || utm_source,
      blog_url: blogURL || "",
      sourceCampaign: utm_campaign,
      sourceContent: utm_content,
      sourceMedium: utm_medium,
      sourceCampaignTerm: utm_term,
      gclid,
      loc_physical_ms,
      device,
      wantCyberRiskTools,
      website: formData.website,
    };

    let data = await addClientAndSendOtp(body);

    if (data.status == 201) {
      updateSearchParam("step", "1");
      saveSessionStorage(SessionItem.PRODUCT, currentProduct);
      webgetQuoteGTM(body);
      otpSentAt.current = new Date().toISOString();
      const res = await data.json();
      if (res.otp_uuid) setOtpUuid(res.otp_uuid);
      if (res.lead_prospect_id) {
        saveSessionStorage(SessionItem.LEAD_ID, res.lead_prospect_id);
        setLeadId(res.lead_prospect_id);
      }

      if(res.enquiry_id){
        saveSessionStorage(SessionItem.ENQUIRY_ID, res.enquiry_id);
      }else{
        clearSessionStorage(SessionItem.ENQUIRY_ID);
      }

      if (res.user) {
        saveSessionStorage(SessionItem.USER_UUID, res?.user?.user_uuid);
        if (res.access_token) {
          storeTokens(res.access_token, res.refresh_token);
        }

        setCurrentClientId(res.user.id);
        setEmailSent(formData.phoneNumber);
        setStepTwoActive(true);
        setStepOneActive(false);
        setCurrentClient({ ...res.user });
        trackLeadDetailsSubmittedOnce(res.user, formData);
      } else {
        setStepOneActive(false);
      }
    } else {
      let errorRes = await data.json();
      toast.error(errorRes.error, {
        position: "top-left",
        hideProgressBar: true,
      });
    }
    setLoading(false);
    return data.status == 201;
  };

  const handleContinue = async (event) => {
    event?.preventDefault();
    setErrors({});
    setLoading(true);

    const otpError = isValidation("otp", formData.otp);
    if (otpError) {
      setErrors({ ...errors, otp: otpError });
      setLoading(false);
      return;
    }

    let body = {
      mobile: formData.phoneNumber,
      otp: formData.otp,
      leadId,
      otp_uuid: otpUuid,
    };

    let data = await otpVerify(body);
    data = await data.json();
    setLoading(false);
    const otpEnteredAt = new Date().toISOString();
    if (data.user) {
      setWrongOtp(false);
      setOtpError("");
      trackOtpEntered({
        mobile: formData.phoneNumber,
        otpUuid,
        otp: formData.otp,
        retryCount: retryCount.current,
        invalidOtpAttempts: invalidOtpAttempts.current,
        otpSentAt: otpSentAt.current,
        otpEnteredAt,
      });
      storeTokens(data.access_token, data.refresh_token);

      setCurrentClientId(data.user.id);
      setEmailSent(formData.phoneNumber);
      setStepTwoActive(true);
      setStepOneActive(false);
      setCurrentClient({ ...data.user });
      trackLeadDetailsSubmittedOnce(data.user);
    } else {
      invalidOtpAttempts.current += 1;
      trackOtpEntered({
        mobile: formData.phoneNumber,
        otpUuid,
        otp: formData.otp,
        retryCount: retryCount.current,
        invalidOtpAttempts: invalidOtpAttempts.current,
        otpSentAt: otpSentAt.current,
        otpEnteredAt,
      });
      setWrongOtp(true);
      setOtpError(data.message || data.error || "Incorrect OTP");
    }
    return !!data.user;
  };

  const handleStepTwoContinue = async (event, company = companyValue) => {
    event?.preventDefault();
    setErrors({});
    setInsurerQuoteDetails({});
    clearQuoteSession();
    setInsurerQuote([]);
    setInsurerNoQuotes([]);

    if (!formData.companyName && !company?.value && !company?.name) {
      setErrors({ ...errors, companyName: "Company name is required" });
      return;
    }
    setLoading(true);
    const urlParams = new URL(window.location.href).searchParams;
    const utm_source = urlParams.get("utm_source") || "";
    const utm_campaign = urlParams.get("utm_campaign") || "";
    const utm_content = urlParams.get("utm_content") || "";
    const utm_medium = urlParams.get("utm_medium") || "";
    const utm_term = urlParams.get("utm_term") || "";
    const gclid = urlParams.get("gclid") || "";

    let body = {
      name: formData.name.trim(),
      email: formData.emailAddress.trim().toLowerCase(),
      mobile: formData.phoneNumber,

      // all handle
      companyName:
        typeof company?.value === "string" &&
          (company?.value?.match(
            /^[LUu][0-9]{5}[A-Za-z]{2}[0-9]{4}[A-Za-z]{3}[0-9]{6}$/
          ) ||
            company?.value?.match(/^[A-Za-z]{3}-[0-9]{4}$/))
          ? company.name?.trim() // if probe
          : formData.companyName // if none of above
            ? formData.companyName.trim()
            : company?.name?.trim(), // old company
      companyId:
        typeof company?.value === "string" &&
          (company?.value?.match(
            /^[LUu][0-9]{5}[A-Za-z]{2}[0-9]{4}[A-Za-z]{3}[0-9]{6}$/
          ) ||
            company?.value?.match(/^[A-Za-z]{3}-[0-9]{4}$/))
          ? null
          : formData.companyName
            ? null
            : company?.value !== "0"
              ? company?.value
              : null,
      cin_or_llp:
        typeof company?.value === "string" &&
          (company?.value?.match(
            /^[LUu][0-9]{5}[A-Za-z]{2}[0-9]{4}[A-Za-z]{3}[0-9]{6}$/
          ) ||
            company?.value?.match(/^[A-Za-z]{3}-[0-9]{4}$/))
          ? company?.value !== "0"
            ? company?.value
            : null
          : null,

      productId: currentProduct?.id ? currentProduct?.id : DEFAULT_PRODUCT.id,
      leadSource: utm_source,
      sourceCampaign: utm_campaign,
      sourceContent: utm_content,
      sourceMedium: utm_medium,
      sourceCampaignTerm: utm_term,
      leadId,
      gclid,
      // Netra: ask for the pre-OTP prefill token (the response's `netra`) for this engine product.
      ...(netraProduct ? { netraProduct } : {}),
    };

    let data = await saveUserCompany(body);
    if (data.status === 400) {
      setLoading(false);
      toast.error("Something went wrong!", {
        position: "top-left",
        hideProgressBar: true,
      });
      return;
    }
    if (data) {
      trackBusinessNameSubmitted({
        company: data.company,
        user: currentClient,
        product: currentProduct,
        lead: {
          name: formData.name,
          email: formData.emailAddress.toLowerCase(),
          mobile: formData.phoneNumber,
        },
      });
      if (L1QuestionList.length) updateSearchParam("step", "2");
      if (data?.leadDetails && data?.leadDetails?.lead_prospect_id)
        saveSessionStorage(
          SessionItem.LEAD_ID,
          data?.leadDetails?.lead_prospect_id
        );
      if (data?.leadDetails && data?.leadDetails?.opportunity_id)
        saveSessionStorage(
          SessionItem.Opportunity_ID,
          data?.leadDetails?.opportunity_id
        );
      else {
        removeSessionStorage(SessionItem.Opportunity_ID);
      }
      saveSessionStorage(SessionItem.COMPANY, {
        company_id: data.company.id,
        companyName: data.company.companyName,
        company_uuid: data.company.company_uuid,
      });
      sessionStorage.setItem(
        "_company",
        JSON.stringify({
          company_id: data.company.id,
          companyName: data.company.companyName,
          company_uuid: data.company.company_uuid,
        })
      );
      if (currentProduct?.id)
        getL1AnswerAPI(currentClient.id, data.company.id, currentProduct?.id);
      setBusinessSelectValue({
        ...data.company,
        name: data.company.companyName,
        value: data.company.id,
      });

      setCurrentClient({
        ...currentClient,
        company_id: data.company.id,
        companyName: data.company.companyName,
        company_uuid: data.company.company_uuid,
      });

      if (setShowL1Question && L1QuestionList.length) {
        // The form stays mounted, so clear loading or its button stays stuck on back.
        setLoading(false);
        // The save response goes along for the new onboarding (D&O journey id); classic callers ignore it.
        setShowL1Question(true, data);
      } else if (disableRedirect && onEmptyQuoteSelection) {
        onEmptyQuoteSelection();
      } else if (
        currentProduct &&
        currentProduct?.shortName &&
        URL_NEXT[currentProduct.shortName]
      ) {
        router.push(URL_NEXT[currentProduct.shortName]);
      } else if (onEmptyQuoteSelection) {
        onEmptyQuoteSelection();
      } else {
        router.push("/thank-you");
      }
    } else {
      setLoading(false);
    }
  };

  return {
    formData,
    setField,
    handleChange,
    isValidation,
    errors,
    isValid,
    loading,
    wrongOtp,
    otpError,
    isStepOneActive,
    setStepOneActive,
    isStepTwoActive,
    setStepTwoActive,
    companyValue,
    setCompanyValue,
    wantCyberRiskTools,
    setWantCyberRiskTools,
    postData,
    handleContinue,
    handleStepTwoContinue,
    updateSearchParam,
    sectionWiseQuestion,
  };
}
