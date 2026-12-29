import React, { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Modal, Form } from "react-bootstrap";

import StateContext from "@/StateContext";
import { saveUserCompany } from "@/services/clientService";
import { getCompanyDetailsByUUID } from "@/services/paymentService";
import {
  getBimaNetraProduct,
  getBimaNetraIndustries,
  navigateBimaNetra,
} from "@/services/bimaNetraService";
import {
  trackBimaNetraBackClicked,
  trackBimaNetraCompanyContinueClicked,
  trackBimaNetraCompanyDetailsContinueClicked,
  trackBimaNetraCompanyDetailsStepViewed,
  trackBimaNetraCompanyStepViewed,
  trackBimaNetraFlowClosedClicked,
  trackBimaNetraRisknoxHandoffFailed,
  trackBimaNetraRisknoxHandoffInitiated,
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

const TYPE_OF_COMPANY_OPTIONS = [
  { name: "Individual Person", value: "individual-person" },
  { name: "Sole Proprietorship", value: "sole-proprietorship" },
  { name: "Private Limited Company (PVT. LTD.)", value: "private-limited-company" },
  { name: "Public Limited Company (PLC)", value: "public-limited-company" },
  { name: "Limited Liability Partnership (LLP)", value: "llp" },
  { name: "One Person Company", value: "one-person-company" },
];
const FLOW_SOURCE = "Dashboard";
const SKIP_WEBSITE_TYPES = [
  "individual-person",
  "sole-proprietorship",
  "one-person-company",
];

const isRealCinOrLlp = (value) =>
  typeof value === "string" && value !== "Unknown Value" && value !== "0";

const STEP = {
  COMPANY_SELECT: "company-select",
  COMPANY_DETAILS: "company-details",
  NAVIGATE: "navigate",
};

const TRANSITION_BAR_COUNT = 12;
const TRANSITION_PAIR_COUNT = TRANSITION_BAR_COUNT / 2;
const TRANSITION_STAGGER_MS = 200;
const TRANSITION_FILL_MS = 700;
const TRANSITION_DRAIN_MS = 700;
const TRANSITION_PHASE1_TOTAL_MS =
  (TRANSITION_PAIR_COUNT - 1) * TRANSITION_STAGGER_MS + TRANSITION_FILL_MS;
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
                  animationDelay: `${fillDelay}ms, ${drainDelay}ms`,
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

// Backend field casing for `company/company-details/{uuid}` is inconsistent
// (see dashboardService.js's own defensive fallbacks for this endpoint), so
// every prefill field below checks a couple of aliases before falling back.
const pickFirst = (...values) => values.find((value) => value !== undefined && value !== null && value !== "");

export default function BimaNetraDashboardModal({ show, handleClose }) {
  const { currentClient, currentClientDetails } = useContext(StateContext);

  const [step, setStep] = useState(STEP.COMPANY_SELECT);
  const [loading, setLoading] = useState(false);

  const [productId, setProductId] = useState(null);
  const [productName, setProductName] = useState("");
  const [industryOptions, setIndustryOptions] = useState([]);

  const [companyValue, setCompanyValue] = useState(null);
  const [industryValue, setIndustryValue] = useState(null);
  const [typeOfCompany, setTypeOfCompany] = useState(null);
  const [website, setWebsite] = useState("");

  const [navigateError, setNavigateError] = useState("");
  const [showTransition, setShowTransition] = useState(false);

  const userId = currentClientDetails?.id || currentClient?.id;

  useEffect(() => {
    if (!show) return;
    setStep(STEP.COMPANY_SELECT);
    setLoading(false);
    setCompanyValue(null);
    setIndustryValue(null);
    setTypeOfCompany(null);
    setWebsite("");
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
    if (step === STEP.COMPANY_SELECT)
      trackBimaNetraCompanyStepViewed({
        "Flow Source": FLOW_SOURCE,
        "Product ID": productId,
        "Product Name": productName,
        "User ID": userId,
      });
    else if (step === STEP.COMPANY_DETAILS)
      trackBimaNetraCompanyDetailsStepViewed({
        "Flow Source": FLOW_SOURCE,
        "Product ID": productId,
        "Product Name": productName,
        "User ID": userId,
        "Company ID": companyValue?.value,
        "Company Name": companyValue?.name,
      });
  }, [show, step, productId, productName]);

  const goToNavigateStep = async (finalCompanyIdValue) => {
    setStep(STEP.NAVIGATE);
    setNavigateError("");

    if (!userId || !finalCompanyIdValue) {
      trackBimaNetraRisknoxHandoffFailed({
        "Flow Source": FLOW_SOURCE,
        "Product ID": productId,
        "Product Name": productName,
        "User ID": userId,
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
      "User ID": userId,
      "Company ID": finalCompanyIdValue,
      "Company Name": companyValue?.name,
    };
    trackBimaNetraRisknoxHandoffInitiated(handoffProperties);
    let failureReason = "Risknox handoff request failed";
    try {
      const res = await navigateBimaNetra(userId, finalCompanyIdValue);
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

    const isExistingCompany = companyValue.type === "user";
    const companyRecord =
      companyValue.data ||
      (currentClient?.companies || []).find(
        (item) => item.id === companyValue.value,
      ) ||
      null;
    const companyUuid = companyRecord?.company_uuid || companyRecord?.companyUuid;

    if (isExistingCompany && companyUuid) {
      try {
        const details = await getCompanyDetailsByUUID(companyUuid);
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

        setWebsite(pickFirst(details?.website, details?.website_url, "") || "");
      } catch (_error) {
        setIndustryValue(null);
        setTypeOfCompany(null);
        setWebsite("");
      }
    } else {
      setIndustryValue(null);
      setTypeOfCompany(null);
      setWebsite("");
    }

    setStep(STEP.COMPANY_DETAILS);
    setLoading(false);
  };

  const isCompanyDetailsValid =
    industryValue?.value &&
    typeOfCompany?.value;

  const handleCompanyDetailsSubmit = async (event) => {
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

    const isExistingCompany = companyValue.type === "user";
    const res = await saveUserCompany({
      userId,
      name: currentClientDetails?.name || currentClient?.name,
      email: currentClientDetails?.email || currentClient?.email,
      mobile: currentClientDetails?.mobile || currentClient?.mobile,
      ...(isExistingCompany
        ? { companyId: companyValue.value }
        : {
            companyName: companyValue.name,
            cin_or_llp: isRealCinOrLlp(companyValue.value) ? companyValue.value : null,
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
      await goToNavigateStep(res.company.id);
    }
    setLoading(false);
  };

  const handleBack = () => {
    trackBimaNetraBackClicked({
      "Flow Source": FLOW_SOURCE,
      "Product ID": productId,
      "Product Name": productName,
      "Current Step": step,
      "User ID": userId,
    });
    if (step === STEP.COMPANY_DETAILS) setStep(STEP.COMPANY_SELECT);
  };

  const heading = {
    [STEP.COMPANY_SELECT]: "Select Your Company",
    [STEP.COMPANY_DETAILS]: "Tell Us About Your Company",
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
    setStep(STEP.COMPANY_SELECT);
    handleClose();
  };

  return (
    <>
      {showTransition && <NavigateTransition />}
      <Modal show={show && !showTransition} onHide={handleTrackedClose} centered className={style.mdlOuter}>
        <Modal.Body className={style.mdlBody}>
          <FormCard customClass={style.card}>
            {step === STEP.COMPANY_DETAILS && (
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

              {step === STEP.COMPANY_SELECT && (
                <Form id="bimaNetraCompanySelectForm" onSubmit={handleCompanySelectSubmit}>
                  <BusinessNameDropDown
                    companyValue={companyValue}
                    setCompanyValue={setCompanyValue}
                  />
                </Form>
              )}

              {step === STEP.COMPANY_DETAILS && (
                <Form id="bimaNetraCompanyDetailsForm" onSubmit={handleCompanyDetailsSubmit}>
                  <SelectDropdown
                    id="bima-netra-industry"
                    label="Industry Type"
                    name="industry"
                    options={industryOptions}
                    placeholder="Select industry"
                    search
                    onChange={(value, option) => setIndustryValue(option)}
                    value={industryValue}
                    required
                    customClass="mb-3"
                  />
                  <SelectDropdown
                    id="bima-netra-company-type"
                    label="Type of Company"
                    name="typeOfCompany"
                    options={TYPE_OF_COMPANY_OPTIONS}
                    placeholder="Select company type"
                    onChange={(value, option) => setTypeOfCompany(option)}
                    value={typeOfCompany}
                    search
                    required
                    customClass="mb-3"
                  />
                  {!SKIP_WEBSITE_TYPES.includes(typeOfCompany?.value) && (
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

              {step === STEP.NAVIGATE && (
                <p className={style.description}>
                  {navigateError || "Hang tight, we're taking you to your risk report..."}
                </p>
              )}
            </div>

            {step !== STEP.NAVIGATE && (
              <div className={style.bottomGroup}>
                <FormDivider />

                {step === STEP.COMPANY_SELECT && (
                  <p className={style.description}>
                    Netra empowers organizations to manage risks, ensure security,
                    and protect what matters most—all from one powerful platform.
                  </p>
                )}

                <ButtonItem
                  id="bima-netra-dashboard-submit-btn"
                  title={
                    {
                      [STEP.COMPANY_SELECT]: "Continue",
                      [STEP.COMPANY_DETAILS]: "Continue",
                    }[step]
                  }
                  variante="orange"
                  size="big"
                  rightIcon={<ArrowRight />}
                  isFontNormal={true}
                  disabled={
                    loading ||
                    {
                      [STEP.COMPANY_SELECT]: !companyValue?.value,
                      [STEP.COMPANY_DETAILS]: !isCompanyDetailsValid,
                    }[step]
                  }
                  loading={loading}
                  className="w-100"
                  onClick={
                    {
                      [STEP.COMPANY_SELECT]: handleCompanySelectSubmit,
                      [STEP.COMPANY_DETAILS]: handleCompanyDetailsSubmit,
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
