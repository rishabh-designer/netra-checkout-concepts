import React, { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Modal, Form } from "react-bootstrap";
import { toast } from "react-toastify";

import StateContext from "@/StateContext";
import { phoneNumberPattern, validateEmail } from "@/utils";
import { addClientAndSendOtp, saveUserCompany } from "@/services/clientService";
import { getCompanyDetailsByUUID } from "@/services/paymentService";
import {
  getBimaNetraProduct,
  getBimaNetraIndustries,
  sendBimaNetraOtp,
  verifyBimaNetraOtp,
  navigateBimaNetra,
} from "@/services/bimaNetraService";
import {
  trackBimaNetraBackClicked,
  trackBimaNetraCompanyContinueClicked,
  trackBimaNetraCompanyDetailsContinueClicked,
  trackBimaNetraCompanyDetailsStepViewed,
  trackBimaNetraCompanyStepViewed,
  trackBimaNetraFlowClosedClicked,
  trackBimaNetraMobileStepViewed,
  trackBimaNetraOtpResendClicked,
  trackBimaNetraOtpStepViewed,
  trackBimaNetraRisknoxHandoffFailed,
  trackBimaNetraRisknoxHandoffInitiated,
  trackBimaNetraSendOtpClicked,
  trackBimaNetraVerifyOtpClicked,
} from "@/utils/analytics/mixpanel";

import FormCard from "@/component/v3/FormElements/FormCard";
import BackButton from "@/component/v3/FormElements/BackButton";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import BusinessNameDropDown from "@/component/v3/FormElements/BusinessNameDropDown";
import ButtonItem from "@/component/v3/Button";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import CrossIcon from "@/component/v4/Icons/CrossIcon";

import style from "./style.module.css";

const RESEND_SECONDS = 30;
const FLOW_SOURCE = "Product Page";

const TYPE_OF_COMPANY_OPTIONS = [
  { name: "Individual Person", value: "individual-person" },
  { name: "Sole Proprietorship", value: "sole-proprietorship" },
  { name: "Private Limited Company (PVT. LTD.)", value: "private-limited-company" },
  { name: "Public Limited Company (PLC)", value: "public-limited-company" },
  { name: "Limited Liability Partnership (LLP)", value: "llp" },
  { name: "One Person Company", value: "one-person-company" },
];
const SKIP_WEBSITE_TYPES = [
  "individual-person",
  "sole-proprietorship",
  "one-person-company",
];

// Probe-sourced options use "Unknown Value" when Probe has no CIN/LLP, and
// "0" for the manually-typed "use this name" fallback option — neither is a
// real registration number.
const isRealCinOrLlp = (value) =>
  typeof value === "string" && value !== "Unknown Value" && value !== "0";

const isValidClientName = (value) => {
  const trimmedValue = value.trim();
  const letterCount = trimmedValue.replace(/\s/g, "").length;
  return letterCount >= 3 && /^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(trimmedValue);
};

const pickFirst = (...values) =>
  values.find(
    (value) => value !== undefined && value !== null && value !== "",
  );

const STEP = {
  PHONE: "phone",
  OTP: "otp",
  DETAILS: "details",
  COMPANY_NEW: "company-new",
  COMPANY_SELECT: "company-select",
  NAVIGATE: "navigate",
};

const TRANSITION_BAR_COUNT = 12;
const TRANSITION_PAIR_COUNT = TRANSITION_BAR_COUNT / 2;
const TRANSITION_STAGGER_MS = 200;
const TRANSITION_BAR_BASE_HEIGHT_VH = 100;
const TRANSITION_BAR_SHIFT_PX = 200;
const TRANSITION_FILL_MS = 700;
const TRANSITION_DRAIN_MS = 700;
// Phase 1: bars fill bottom-to-top, edges first converging to center.
const TRANSITION_PHASE1_TOTAL_MS =
  (TRANSITION_PAIR_COUNT - 1) * TRANSITION_STAGGER_MS + TRANSITION_FILL_MS;
// Phase 2: bars drain back to empty, center first spreading out to edges.
const TRANSITION_PHASE2_TOTAL_MS =
  (TRANSITION_PAIR_COUNT - 1) * TRANSITION_STAGGER_MS + TRANSITION_DRAIN_MS;
const TRANSITION_REDIRECT_DELAY_MS =
  TRANSITION_PHASE1_TOTAL_MS + TRANSITION_PHASE2_TOTAL_MS;

const NavigateTransition = () => {
  const [isDraining, setIsDraining] = useState(false);

  useEffect(() => {
    const drainTimer = window.setTimeout(
      () => setIsDraining(true),
      TRANSITION_PHASE1_TOTAL_MS,
    );

    return () => window.clearTimeout(drainTimer);
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className={style.transitionOverlay}
      style={{ backgroundColor: isDraining ? "#fff" : "transparent" }}
      aria-hidden="true"
    >
      <div className={style.transitionBars}>
        {Array.from({ length: TRANSITION_BAR_COUNT }).map((_, index) => {
          const pairIndex = Math.min(index, TRANSITION_BAR_COUNT - 1 - index);
          const fillDelay = pairIndex * 100;
          const drainDelay =
              TRANSITION_PHASE1_TOTAL_MS +
              (TRANSITION_PAIR_COUNT - 1 - pairIndex) * 100;

          return (
            <div key={index} className={style.transitionBar}>
              <div
                className={style.transitionBarFill}
                style={{
                  animationDelay: `${fillDelay}ms, ${drainDelay}ms`
                }}
              />
            </div>
          );
        })}
      </div>
    </div>,
    document.body,
  );
};

const FormDivider = () => (
  <div className={style.formDivider} aria-hidden="true">
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="7" viewBox="0 0 18 7" fill="none">
      <path fillRule="evenodd" clipRule="evenodd" d="M3.02753 2.65843C3.40811 2.65843 3.71662 2.34991 3.71662 1.96934C3.71662 1.58876 4.02514 1.28025 4.40571 1.28025H5.90462C6.25801 1.28025 6.54449 0.993768 6.54449 0.640378C6.54449 0.286989 6.83097 0.000509739 7.18436 0.000509739L9.94443 0.000509739C10.2978 0.000509739 10.5843 0.286989 10.5843 0.640378C10.5843 0.993768 10.8708 1.28025 11.2242 1.28025H13.0463C13.4268 1.28025 13.7354 1.58876 13.7354 1.96934C13.7354 2.34991 14.0439 2.65843 14.4244 2.65843H16.3084C16.7615 2.65843 17.1288 3.02571 17.1288 3.47877C17.1288 3.93183 16.7615 4.29912 16.3084 4.29912H14.4244C14.0439 4.29912 13.7354 4.60763 13.7354 4.9882C13.7354 5.36878 13.4268 5.67729 13.0463 5.67729H11.2242C10.8708 5.67729 10.5843 5.96377 10.5843 6.31716C10.5843 6.67055 10.2978 6.95703 9.94443 6.95703L7.18436 6.95703C6.83097 6.95703 6.54449 6.67055 6.54449 6.31716C6.54449 5.96377 6.25801 5.67729 5.90462 5.67729H4.40571C4.02514 5.67729 3.71662 5.36878 3.71662 4.9882C3.71662 4.60763 3.40811 4.29912 3.02754 4.29912H0.820346C0.367282 4.29912 0 3.93183 0 3.47877C0 3.02571 0.367281 2.65843 0.820345 2.65843H3.02753ZM6.94847 3.46262C6.94847 3.85211 7.26422 4.16786 7.65371 4.16786H9.55588C9.94537 4.16786 10.2611 3.85211 10.2611 3.46262C10.2611 3.07313 9.94537 2.75738 9.55588 2.75738H7.65371C7.26422 2.75738 6.94847 3.07313 6.94847 3.46262Z" fill="#FF7700" />
    </svg>
  </div>
);

export default function BimaNetraLeadModal({ show, handleClose }) {
  const { currentClient, currentClientDetails, setCurrentClient, setCurrentClientDetails } =
    useContext(StateContext);

  const [step, setStep] = useState(STEP.PHONE);
  const [loading, setLoading] = useState(false);

  // Product + industries (fetched once per open)
  const [productId, setProductId] = useState(null);
  const [productName, setProductName] = useState("");
  const [industryOptions, setIndustryOptions] = useState([]);

  // Step 1 — mobile
  const [mobileNumber, setMobileNumber] = useState("");
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);

  // Step 2A — OTP
  const [otp, setOtp] = useState("");
  const [otpUuid, setOtpUuid] = useState("");
  const [wrongOtp, setWrongOtp] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [isResendDisabled, setIsResendDisabled] = useState(false);
  const [remainingTime, setRemainingTime] = useState(0);

  // Branch result
  const [userId, setUserId] = useState(null);
  const [isNewUser, setIsNewUser] = useState(false);

  // Step 2B — name/email (Case A)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // Step 2C — company (Case A) / 3C company select (Case B)
  // BusinessNameDropDown is shared by both — it reads/sets the company list
  // via StateContext.currentClient internally, so Case B seeds currentClient
  // from the verify-otp response instead of keeping its own local list.
  const [companyValue, setCompanyValue] = useState(null);
  const [industryValue, setIndustryValue] = useState(null);
  const [typeOfCompany, setTypeOfCompany] = useState(null);
  const [website, setWebsite] = useState("");
  const [missingCompanyDetails, setMissingCompanyDetails] = useState({
    industry: true,
    type: true,
    website: true,
  });
  const [companyDetailsBackStep, setCompanyDetailsBackStep] = useState(STEP.DETAILS);
  const [companySelectBackStep, setCompanySelectBackStep] = useState(STEP.OTP);

  // Step 2D/3D — navigate
  const [navigateError, setNavigateError] = useState("");
  const [showTransition, setShowTransition] = useState(false);

  useEffect(() => {
    if (!show) return;
    setStep(STEP.PHONE);
    setLoading(false);
    const prefillMobile = currentClientDetails?.mobile || "";
    setMobileNumber(prefillMobile);
    const prefillError = prefillMobile ? validatePhone(prefillMobile) : "";
    setErrors({ mobileNumber: prefillError });
    setIsValid(Boolean(prefillMobile) && !prefillError);
    setOtp("");
    setOtpUuid("");
    setWrongOtp(false);
    setOtpError("");
    setIsResendDisabled(false);
    setRemainingTime(0);
    setUserId(null);
    setIsNewUser(false);
    setCurrentClient({});
    setName("");
    setEmail("");
    setCompanyValue(null);
    setIndustryValue(null);
    setTypeOfCompany(null);
    setWebsite("");
    setMissingCompanyDetails({ industry: true, type: true, website: true });
    setCompanyDetailsBackStep(STEP.DETAILS);
    setCompanySelectBackStep(STEP.OTP);
    setNavigateError("");
    setShowTransition(false);

    getBimaNetraProduct().then(async (res) => {
      if (res.status !== 200) return;
      const data = await res.json();
      setProductId(data?.id);
      setProductName(data?.name || data?.title || "");
    });
    getBimaNetraIndustries().then(async (res) => {
      if (res.status !== 200) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : data?.industries || [];
      setIndustryOptions(list.map((item) => ({ name: item.value, value: item.id })));
    });
  }, [show]);

  useEffect(() => {
    if (!show) return;
    if (step === STEP.PHONE)
      trackBimaNetraMobileStepViewed({
        "Flow Source": FLOW_SOURCE,
        "Product ID": productId,
        "Product Name": productName,
      });
    else if (step === STEP.OTP)
      trackBimaNetraOtpStepViewed({
        "Flow Source": FLOW_SOURCE,
        "Product ID": productId,
        "Product Name": productName,
        Mobile: mobileNumber,
        "OTP UUID": otpUuid,
      });
    else if (step === STEP.COMPANY_SELECT)
      trackBimaNetraCompanyStepViewed({
        "Flow Source": FLOW_SOURCE,
        "Product ID": productId,
        "Product Name": productName,
        "User ID": userId,
      });
    else if (step === STEP.COMPANY_NEW)
      trackBimaNetraCompanyDetailsStepViewed({
        "Flow Source": FLOW_SOURCE,
        "Product ID": productId,
        "Product Name": productName,
        "User ID": userId,
        "Company ID": companyValue?.value,
        "Company Name": companyValue?.name,
      });
  }, [show, step, productId, productName]);

  useEffect(() => {
    if (!isResendDisabled) return;
    const intervalId = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev > 1) return prev - 1;
        clearInterval(intervalId);
        setIsResendDisabled(false);
        return 0;
      });
    }, 1000);
    return () => clearInterval(intervalId);
  }, [isResendDisabled]);

  const goToNavigateStep = async (finalUserId, finalCompanyIdValue) => {
    setStep(STEP.NAVIGATE);
    setNavigateError("");

    if (!finalUserId || !finalCompanyIdValue) {
      trackBimaNetraRisknoxHandoffFailed({
        "Flow Source": FLOW_SOURCE,
        "Product ID": productId,
        "Product Name": productName,
        "User ID": finalUserId,
        "Company ID": finalCompanyIdValue,
        "Error Message": "Missing user or company details",
      });
      setNavigateError(
        "Something went wrong — missing user or company details. Please try again.",
      );
      return;
    }

    const handoffProperties = {
      "Flow Source": FLOW_SOURCE,
      "Product ID": productId,
      "Product Name": productName,
      "User ID": finalUserId,
      "Company ID": finalCompanyIdValue,
      "Company Name": companyValue?.name,
    };
    trackBimaNetraRisknoxHandoffInitiated(handoffProperties);
    let failureReason = "Risknox handoff request failed";
    try {
      const res = await navigateBimaNetra(finalUserId, finalCompanyIdValue);
      if (res.status === 200 || res.status === 201) {
        const data = await res.json();
        if (data?.redirectUrl) {
          window.location.href = data.redirectUrl;
          return;
        }
        failureReason = "Redirect URL missing from handoff response";
      } else {
        failureReason = `Risknox handoff returned status ${res.status}`;
      }
    } catch (error) {
      failureReason = error?.message || failureReason;
    }
    trackBimaNetraRisknoxHandoffFailed({
      ...handoffProperties,
      "Error Message": failureReason,
    });
    setNavigateError("Something went wrong while redirecting you. Please try again.");
  };

  const validatePhone = (value) => {
    if (!value) return "Mobile number is required";
    if (value.length !== 10) return "Mobile number should be 10 digits";
    if (phoneNumberPattern.test(value))
      return "Mobile number should start with 5, 6, 7, 8 or 9";
    return "";
  };

  const handlePhoneChange = (event) => {
    const value = event.target.value.replace(/\D/g, "").slice(0, 10);
    setMobileNumber(value);
    const error = validatePhone(value);
    setErrors({ mobileNumber: error });
    setIsValid(!error);
  };

  const sendOtpRequest = async (isResend = false) => {
    const otpProperties = {
      "Flow Source": FLOW_SOURCE,
      "Product ID": productId,
      "Product Name": productName,
      Mobile: mobileNumber,
      "OTP UUID": otpUuid,
    };
    if (isResend) trackBimaNetraOtpResendClicked(otpProperties);
    else trackBimaNetraSendOtpClicked(otpProperties);
    setLoading(true);
    const res = await sendBimaNetraOtp(mobileNumber);
    if (res.status === 200 || res.status === 201) {
      const data = await res.json();
      setOtpUuid(data.otp_uuid);
      setStep(STEP.OTP);
      setOtp("");
      setWrongOtp(false);
      setOtpError("");
      setIsResendDisabled(true);
      setRemainingTime(RESEND_SECONDS);
      if (isResend) toast.success(data.message || "OTP sent successfully");
    }
    setLoading(false);
  };

  const handlePhoneSubmit = (event) => {
    event.preventDefault();
    const error = validatePhone(mobileNumber);
    if (error) {
      setErrors({ mobileNumber: error });
      return;
    }
    sendOtpRequest();
  };

  const handleChangeOtp = (event) => {
    const { value } = event.target;
    if (/^\d{0,6}$/.test(value)) {
      setOtp(value);
      if (wrongOtp) {
        setWrongOtp(false);
        setOtpError("");
      }
    }
  };

  const handleOtpSubmit = async (event) => {
    event.preventDefault();
    if (otp.length !== 6) {
      setOtpError("Please enter the 6 digit OTP");
      setWrongOtp(true);
      return;
    }
    trackBimaNetraVerifyOtpClicked({
      "Flow Source": FLOW_SOURCE,
      "Product ID": productId,
      "Product Name": productName,
      Mobile: mobileNumber,
      "OTP UUID": otpUuid,
    });
    setLoading(true);
    const res = await verifyBimaNetraOtp(mobileNumber, otp, otpUuid);
    if (res.status === 200 || res.status === 201) {
      const data = await res.json();
      if (data.isNewUser) {
        setIsNewUser(true);
        setStep(STEP.DETAILS);
      } else {
        setIsNewUser(false);
        setUserId(data.user?.id);
        setName(data.user?.name || "");
        setEmail(data.user?.email || "");
        const mergedClient = { ...data.user, companies: data.companies || [] };
        setCurrentClient(mergedClient);
        setCurrentClientDetails(mergedClient);
        setCompanySelectBackStep(STEP.OTP);
        setStep(STEP.COMPANY_SELECT);
      }
    } else {
      setOtpError("Incorrect OTP");
      setWrongOtp(true);
    }
    setLoading(false);
  };

  const handleBack = () => {
    trackBimaNetraBackClicked({
      "Flow Source": FLOW_SOURCE,
      "Product ID": productId,
      "Product Name": productName,
      "Current Step": step,
    });
    if (step === STEP.OTP) setStep(STEP.PHONE);
    else if (step === STEP.DETAILS) setStep(STEP.OTP);
    else if (step === STEP.COMPANY_SELECT) setStep(companySelectBackStep);
    else if (step === STEP.COMPANY_NEW) setStep(companyDetailsBackStep);
    setOtp("");
    setWrongOtp(false);
    setOtpError("");
  };

  const handleNameChange = (event) => {
    const lettersOnlyName = event.target.value.replace(/[^A-Za-z\s]/g, "");
    setName(lettersOnlyName);
  };

  const isNameValid = isValidClientName(name);
  const isNameEmailValid = isNameValid && validateEmail(email.trim());

  const handleDetailsSubmit = async (event) => {
    event.preventDefault();
    if (!isNameEmailValid) return;
    setLoading(true);
    const res = await addClientAndSendOtp({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      mobile: mobileNumber,
      productId,
      isBimaNetra: true,
    });
    if (res.status === 200 || res.status === 201) {
      const data = await res.json();
      setUserId(data.user?.id);
      setCompanySelectBackStep(STEP.DETAILS);
      setStep(STEP.COMPANY_SELECT);
    }
    setLoading(false);
  };

  const isCompanyDetailsValid =
    companyValue?.name &&
    industryValue?.value &&
    typeOfCompany?.value;

  const handleCompanyNewSubmit = async (event) => {
    event.preventDefault();
    if (!isCompanyDetailsValid) return;
    trackBimaNetraCompanyDetailsContinueClicked({
      "Flow Source": FLOW_SOURCE,
      "Product ID": productId,
      "Product Name": productName,
      "User ID": userId,
      "Company ID": companyValue?.value,
      "Company Name": companyValue?.name,
      "Industry ID": industryValue?.value,
      "Industry Name": industryValue?.name,
      "Company Type": typeOfCompany?.value,
      Website: website.trim(),
    });
    setLoading(true);
    const isExistingCompany =
      companyValue.type === "user" ||
      (currentClient?.companies || []).some(
        (item) => item.id === companyValue.value,
      );
    const res = await saveUserCompany({
      userId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      mobile: mobileNumber,
      ...(isExistingCompany
        ? { companyId: companyValue.value }
        : {
            companyName: companyValue?.name,
            cin_or_llp: isRealCinOrLlp(companyValue?.value)
              ? companyValue.value
              : null,
          }),
      productId,
      industry_name: industryValue?.name,
      industry_id: industryValue?.value,
      type_of_company: typeOfCompany?.value,
      website: SKIP_WEBSITE_TYPES.includes(typeOfCompany?.value)
        ? null
        : website.trim() || null,
    });
    if (res?.company?.id) {
      await goToNavigateStep(userId, res.company.id);
    }
    setLoading(false);
  };

  const handleCompanySelectSubmit = async (event) => {
    event.preventDefault();
    if (!companyValue?.value) return;
    trackBimaNetraCompanyContinueClicked({
      "Flow Source": FLOW_SOURCE,
      "Product ID": productId,
      "Product Name": productName,
      "User ID": userId,
      "Company ID": companyValue?.value,
      "Company Name": companyValue?.name,
    });
    setLoading(true);

    const companyRecord =
      companyValue.data ||
      (currentClient?.companies || []).find(
        (item) => item.id === companyValue.value,
      ) ||
      null;
    const isExistingCompany =
      companyValue.type === "user" || Boolean(companyRecord?.id);
    const selectedCompanyUuid =
      companyRecord?.company_uuid || companyRecord?.companyUuid;

    if (isExistingCompany && selectedCompanyUuid) {
      try {
        const details = await getCompanyDetailsByUUID(selectedCompanyUuid);
        const industryId = pickFirst(details?.industry_id, details?.industryId);
        const matchedIndustry = industryOptions.find(
          (option) => String(option.value) === String(industryId),
        );
        setIndustryValue(matchedIndustry || null);

        const typeValue = pickFirst(
          details?.type_of_company,
          details?.typeOfCompany,
        );
        const matchedType = TYPE_OF_COMPANY_OPTIONS.find(
          (option) => option.value === typeValue,
        );
        setTypeOfCompany(matchedType || null);

        const storedWebsite =
          pickFirst(details?.website, details?.website_url, "") || "";
        setWebsite(storedWebsite);

        const missingDetails = {
          industry: !matchedIndustry,
          type: !matchedType,
          website:
            !matchedType ||
            (!SKIP_WEBSITE_TYPES.includes(matchedType.value) &&
              !storedWebsite.trim()),
        };
        setMissingCompanyDetails(missingDetails);

        if (!Object.values(missingDetails).some(Boolean)) {
          await goToNavigateStep(userId, companyValue.value);
          setLoading(false);
          return;
        }
      } catch (_error) {
        setIndustryValue(null);
        setTypeOfCompany(null);
        setWebsite("");
        setMissingCompanyDetails({ industry: true, type: true, website: true });
      }
    } else {
      setIndustryValue(null);
      setTypeOfCompany(null);
      setWebsite("");
      setMissingCompanyDetails({ industry: true, type: true, website: true });
    }

    setCompanyDetailsBackStep(STEP.COMPANY_SELECT);
    setStep(STEP.COMPANY_NEW);
    setLoading(false);
  };

  const heading = {
    [STEP.PHONE]: "Welcome to Bima Netra",
    [STEP.OTP]: "Verify Your Mobile Number",
    [STEP.DETAILS]: "Tell Us About You",
    [STEP.COMPANY_NEW]: "Tell Us About Your Company",
    [STEP.COMPANY_SELECT]: "Select Your Company",
    [STEP.NAVIGATE]: "Preparing Your Risk Report",
  }[step];

  const handleTrackedClose = () => {
    trackBimaNetraFlowClosedClicked({
      "Flow Source": FLOW_SOURCE,
      "Product ID": productId,
      "Product Name": productName,
      "Current Step": step,
      "User ID": userId,
    });
    setStep(STEP.PHONE);
    handleClose();
  };

  return (
    <>
      {showTransition && <NavigateTransition />}
      <Modal show={show && !showTransition} onHide={handleTrackedClose} centered className={style.mdlOuter}>
      <Modal.Body className={style.mdlBody}>
        <FormCard customClass={style.card}>
          {!isNewUser && step !== STEP.PHONE && step !== STEP.NAVIGATE && (
            <BackButton
              icon={<ArrowLeft />}
              closeButton
              customClass={style.backCta}
              onClick={handleBack}
            />
          )}
          <BackButton icon={<CrossIcon />} closeButton position="right" onClick={handleTrackedClose} />

          <div className={style.topGroup}>
            <h2 className={style.heading}>{heading}</h2>

            {step === STEP.PHONE && (
              <Form id="bimaNetraPhoneForm" onSubmit={handlePhoneSubmit}>
                <FloatInput
                  name="mobileNumber"
                  label="Enter Mobile Number"
                  type="number"
                  value={mobileNumber}
                  required={true}
                  onChange={handlePhoneChange}
                  placeholder="00000 00000"
                  prefix="+91"
                  maxLength={10}
                  errors={errors.mobileNumber}
                  isValid={isValid}
                  customClass="mb-0"
                />
              </Form>
            )}

            {step === STEP.OTP && (
              <Form id="bimaNetraOtpForm" onSubmit={handleOtpSubmit}>
                <FloatInput
                  name="otp"
                  label="Enter OTP"
                  type="number"
                  value={otp}
                  required={true}
                  onChange={handleChangeOtp}
                  placeholder="6 digit OTP"
                  errors={wrongOtp ? otpError || "Incorrect OTP" : ""}
                  isValid={otp.length === 6}
                  customClass="mb-0"
                />
              </Form>
            )}

            {step === STEP.DETAILS && (
              <Form id="bimaNetraDetailsForm" onSubmit={handleDetailsSubmit}>
                <FloatInput
                  name="name"
                  label="Full Name"
                  type="text"
                  value={name}
                  required={true}
                  onChange={handleNameChange}
                  placeholder="Full Name"
                  errors={
                    name && !isNameValid
                      ? "Name must contain at least 3 letters"
                      : ""
                  }
                  isValid={isNameValid}
                  customClass="mb-3"
                />
                <FloatInput
                  name="email"
                  label="Email Address"
                  type="email"
                  value={email}
                  required={true}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  isValid={validateEmail(email.trim())}
                  customClass="mb-0"
                />
              </Form>
            )}

            {step === STEP.COMPANY_NEW && (
              <Form id="bimaNetraCompanyForm" onSubmit={handleCompanyNewSubmit}>
                {missingCompanyDetails.industry && (
                  <SelectDropdown
                    id="bima-netra-industry"
                    label="Industry Type"
                    name="industry"
                    options={industryOptions}
                    placeholder="Select industry"
                    onChange={(value, option) => setIndustryValue(option)}
                    value={industryValue}
                    required
                    customClass="mb-3"
                  />
                )}
                {missingCompanyDetails.type && (
                  <SelectDropdown
                    id="bima-netra-company-type"
                    label="Type of Company"
                    name="typeOfCompany"
                    options={TYPE_OF_COMPANY_OPTIONS}
                    placeholder="Select company type"
                    onChange={(value, option) => setTypeOfCompany(option)}
                    value={typeOfCompany}
                    required
                    customClass="mb-3"
                  />
                )}
                {missingCompanyDetails.website &&
                  !SKIP_WEBSITE_TYPES.includes(typeOfCompany?.value) && (
                  <FloatInput
                    name="website"
                    label="Website URL"
                    type="text"
                    value={website}
                    required={false}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://www.example.com"
                    isValid={Boolean(website.trim())}
                    customClass="mb-0"
                  />
                  )}
              </Form>
            )}

            {step === STEP.COMPANY_SELECT && (
              <Form id="bimaNetraCompanySelectForm" onSubmit={handleCompanySelectSubmit}>
                <BusinessNameDropDown
                  companyValue={companyValue}
                  setCompanyValue={setCompanyValue}
                />
              </Form>
            )}

            {step === STEP.NAVIGATE && (
              <p className={style.description}>
                {navigateError || "Hang tight, we're taking you to your risk report..."}
              </p>
            )}
          </div>

          {step !== STEP.NAVIGATE && (
            <div className={style.bottomGroup}>
              <FormDivider />

              {step === STEP.OTP && (
                <p className={style.helpText}>
                  Sent to <span>+91-{mobileNumber}</span>.{" "}
                  {isResendDisabled ? (
                    `Resend in ${remainingTime}s`
                  ) : (
                    <span className={style.resendLink} onClick={() => sendOtpRequest(true)}>
                      Resend OTP
                    </span>
                  )}
                </p>
              )}

              {step === STEP.PHONE && (
                <p className={style.description}>
                  Netra empowers organizations to manage risks, ensure security,
                  and protect what matters most—all from one powerful platform.
                </p>
              )}

              <ButtonItem
                id="bima-netra-submit-btn"
                title={
                  {
                    [STEP.PHONE]: "Send OTP",
                    [STEP.OTP]: "Verify OTP",
                    [STEP.DETAILS]: "Continue",
                    [STEP.COMPANY_NEW]: "Continue",
                    [STEP.COMPANY_SELECT]: "Continue",
                  }[step]
                }
                variante="orange"
                size="big"
                rightIcon={<ArrowRight />}
                isFontNormal={true}
                disabled={
                  loading ||
                  {
                    [STEP.PHONE]: !isValid,
                    [STEP.OTP]: otp.length !== 6,
                    [STEP.DETAILS]: !isNameEmailValid,
                    [STEP.COMPANY_NEW]: !isCompanyDetailsValid,
                    [STEP.COMPANY_SELECT]: !companyValue?.value,
                  }[step]
                }
                loading={loading}
                className="w-100"
                onClick={
                  {
                    [STEP.PHONE]: handlePhoneSubmit,
                    [STEP.OTP]: handleOtpSubmit,
                    [STEP.DETAILS]: handleDetailsSubmit,
                    [STEP.COMPANY_NEW]: handleCompanyNewSubmit,
                    [STEP.COMPANY_SELECT]: handleCompanySelectSubmit,
                  }[step]
                }
              />
            </div>
          )}
        </FormCard>
      </Modal.Body>
      </Modal>
    </>
  );
}
