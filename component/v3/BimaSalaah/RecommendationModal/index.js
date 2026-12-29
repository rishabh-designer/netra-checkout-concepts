import React, { useContext, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Form } from "react-bootstrap";

import FormInput from "@/component/v3/BimaSalaah/FormInput";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import ButtonItem from "@/component/v3/Button";

import CloseIcon from "@/component/v3/Icons/CloseIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";
import StateContext from "@/StateContext";

export default function RecommendationModal(props) {
  const { show, handleClose, setIsLoadingRecommendation } = props;
  const { getRecommendationResult, currentClient, businessSelectValue } =
    useContext(StateContext);
  const isDashboardUser = !!currentClient?.id;
  const companyOptions = useMemo(
    () =>
      currentClient?.companies?.map((item) => ({
        name: item.companyName,
        value: item.id,
      })) || [],
    [currentClient?.companies],
  );

  const [isRecommendationStepActive, setRecommendationStepActive] =
    useState(!isDashboardUser);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [BusinessDetails, SetBusinessDetails] = useState("");
  const [selectedCompany, setSelectedCompany] = useState({
    name: "",
    value: "",
  });

  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    mobile: "",
    businessName: "",
    company: "",
  });

  useEffect(() => {
    if (!show) return;

    if (!isDashboardUser) {
      setRecommendationStepActive(true);
      return;
    }

    setRecommendationStepActive(false);

    const selectedBusiness = companyOptions.find(
      (item) => item.value === businessSelectValue?.value,
    );
    const currentCompany = companyOptions.find(
      (item) => item.value === currentClient?.company_id,
    );
    const defaultCompany = selectedBusiness ||
      currentCompany ||
      companyOptions[0] || {
        name: "",
        value: "",
      };

    setSelectedCompany(defaultCompany);
  }, [
    businessSelectValue?.value,
    companyOptions,
    currentClient?.company_id,
    isDashboardUser,
    show,
  ]);

  const validateName = (value) => {
    if (!value.trim()) return "Name is required";
    if (value.trim().length < 2)
      return "Name must be at least 2 characters long";
    return "";
  };

  const validateEmail = (value) => {
    if (!value.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
      return "Please enter a valid email address";
    return "";
  };

  const validateMobile = (value) => {
    if (!value.trim()) return "Mobile number is required";
    if (value.length !== 10) {
      return "Mobile number must be 10 digits";
    }
    if (!/^[5-9]/.test(value)) {
      return "Mobile number must start with 5, 6, 7, 8 or 9";
    }
    return "";
  };

  const validateBusinessName = (value) => {
    if (!value.trim()) return "Business name is required";
    return "";
  };

  const handleRecommendationStepToggle = () => {
    const nameError = validateName(name);
    const emailError = validateEmail(email);
    const mobileError = validateMobile(mobile);
    const businessNameError = validateBusinessName(businessName);

    setErrors({
      name: nameError,
      email: emailError,
      mobile: mobileError,
      businessName: businessNameError,
    });

    // If all good → go next
    if (!nameError && !emailError && !mobileError && !businessNameError) {
      setRecommendationStepActive(false);
    }
  };

  const goToRecommendationResultPage = () => {
    if (isDashboardUser && !selectedCompany?.value) {
      setErrors((prev) => ({
        ...prev,
        company: "Please select a company.",
      }));
      return;
    }

    if (!BusinessDetails.trim()) {
      setError("Please explain your business.");
      return;
    }

    setErrors((prev) => ({ ...prev, company: "" }));
    setError(false);
    setLoading(true);
    if (setIsLoadingRecommendation) setIsLoadingRecommendation(true);

    getRecommendationResult({
      name,
      email,
      mobile,
      businessName,
      BusinessDetails,
      userId: isDashboardUser ? currentClient.id : undefined,
      companyId: isDashboardUser ? selectedCompany.value : undefined,
    });
  };

  return (
    <>
      <div className={`${style.rcmndtnMdlOuter} ${show ? style.active : null}`}>
        <div className={style.rcmndtnMdlInner}>
          <div className={style.rcmndtnMdlContent}>
            <div className={style.rcmndtnMdlLft}>
              <div className={style.rcmndtnMdlLftImg}>
                <Image
                  src="/images/bima-intelligence/bi-modal-left.png"
                  width={544}
                  height={704}
                  alt=""
                  aria-hidden="true"
                />
              </div>
            </div>
            <div className={style.rcmndtnMdlRght}>
              {loading && (
                <div className={style.loadingDiv}>
                  <div
                    className={style.rcmndtnMdlBadgeIconCol}
                    style={{ margin: 0, position: "relative" }}
                  >
                    <Image
                      className={style.rcmndtnMdlBadgeIcon}
                      src={`https://${NEXT_IMAGE_BASE_URL}/v3/BimaSalaah/biBadgeShield.svg`}
                      width={51}
                      height={59}
                      loading="lazy"
                      fetchPriority="low"
                      alt="Simple Digital & Transparent"
                    />
                  </div>
                </div>
              )}
              <button
                type="button"
                className={style.mdlClose}
                onClick={handleClose}
              >
                <CloseIcon width={12} height={12} />
              </button>
              <div className={style.rcmndtnMdlFrmWrap}>
                <Form id="recommendationForm">
                  {isRecommendationStepActive ? (
                    <div className={style.rcmndtnFrmFields}>
                      <FormInput
                        label="Tell us your name"
                        type="text"
                        placeholder="Your Name"
                        value={name}
                        onChange={(e) => {
                          let value = e.target.value;
                          value = value.replace(/^\s+/, "");
                          value = value.replace(/[^A-Za-z ]/g, "");
                          value = value
                            .toLowerCase()
                            .replace(/\b\w/g, (ch) => ch.toUpperCase());
                          setName(value);
                        }}
                        errors={errors.name}
                      />
                      <FormInput
                        label="Where do you work?"
                        type="text"
                        placeholder="Your Business Name"
                        value={businessName}
                        onChange={(e) => {
                          let value = e.target.value;
                          value = value.replace(/^\s+/, "");
                          setBusinessName(value);
                        }}
                        errors={errors.businessName}
                      />
                      <FormInput
                        label="Tell us your email"
                        type="email"
                        placeholder="Your Email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                        }}
                        errors={errors.email}
                      />
                      <FormInput
                        label="Tell us your mobile"
                        type="number"
                        placeholder="Your Mobile"
                        value={mobile}
                        onChange={(e) => {
                          let value = e.target.value.replace(/\D/g, "");
                          if (value.length > 10) value = value.slice(0, 10);
                          setMobile(value);
                        }}
                        errors={errors.mobile}
                      />
                      <div className={style.rcmndtnDividerRow}>
                        <span className={style.rcmndtnDividerLine} />
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="7" viewBox="0 0 18 7" fill="none" aria-hidden="true">
                          <path fillRule="evenodd" clipRule="evenodd" d="M3.02753 2.65843C3.40811 2.65843 3.71662 2.34991 3.71662 1.96934C3.71662 1.58876 4.02514 1.28025 4.40571 1.28025H5.90462C6.25801 1.28025 6.54449 0.993768 6.54449 0.640378C6.54449 0.286989 6.83097 0.000509739 7.18436 0.000509739L9.94443 0.000509739C10.2978 0.000509739 10.5843 0.286989 10.5843 0.640378C10.5843 0.993768 10.8708 1.28025 11.2242 1.28025H13.0463C13.4268 1.28025 13.7354 1.58876 13.7354 1.96934C13.7354 2.34991 14.0439 2.65843 14.4244 2.65843H16.3084C16.7615 2.65843 17.1288 3.02571 17.1288 3.47877C17.1288 3.93183 16.7615 4.29912 16.3084 4.29912H14.4244C14.0439 4.29912 13.7354 4.60763 13.7354 4.9882C13.7354 5.36878 13.4268 5.67729 13.0463 5.67729H11.2242C10.8708 5.67729 10.5843 5.96377 10.5843 6.31716C10.5843 6.67055 10.2978 6.95703 9.94443 6.95703L7.18436 6.95703C6.83097 6.95703 6.54449 6.67055 6.54449 6.31716C6.54449 5.96377 6.25801 5.67729 5.90462 5.67729H4.40571C4.02514 5.67729 3.71662 5.36878 3.71662 4.9882C3.71662 4.60763 3.40811 4.29912 3.02754 4.29912H0.820346C0.367282 4.29912 0 3.93183 0 3.47877C0 3.02571 0.367281 2.65843 0.820345 2.65843H3.02753ZM6.94847 3.46262C6.94847 3.85211 7.26422 4.16786 7.65371 4.16786H9.55588C9.94537 4.16786 10.2611 3.85211 10.2611 3.46262C10.2611 3.07313 9.94537 2.75738 9.55588 2.75738H7.65371C7.26422 2.75738 6.94847 3.07313 6.94847 3.46262Z" fill="#FF7700"/>
                        </svg>
                        <span className={style.rcmndtnDividerLine} />
                      </div>
                      <div className={style.rcmndtnFrmBtn}>
                        <ButtonItem
                          title="Continue"
                          type="button"
                          onClick={handleRecommendationStepToggle}
                          variante="secondary"
                          size="medium"
                          rightIcon={<ArrowRight />}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className={style.rcmndtnFrmFields}>
                      {isDashboardUser && (
                        <SelectDropdown
                          name="recommendationCompany"
                          label="Select your company"
                          placeholder="Select Company"
                          value={selectedCompany}
                          options={companyOptions}
                          onChange={(value) => {
                            const company = companyOptions.find(
                              (item) => item.value === value,
                            );
                            setSelectedCompany(
                              company || { name: "", value: "" },
                            );
                            setErrors((prev) => ({ ...prev, company: "" }));
                          }}
                          error={errors.company}
                          search
                        />
                      )}
                      <div className={style.rcmndtnTxtaraWrap}>
                        <label className={style.rcmndtnTxtaraLabel}>
                          Briefly Explain your Business
                          <span className={style.rcmndtnRequired}> *</span>
                        </label>
                        <textarea
                          className={style.rcmndtnTxtara}
                          placeholder="Example: AQM Technologies, a Mumbai-based organization established in 2000, emphasizes workplace values, integrity, innovation, and collaboration. With over 975 employees, it offers comprehensive testing services to the BFSI sector, demonstrating thought leadership."
                          value={BusinessDetails}
                          onChange={(e) => SetBusinessDetails(e.target.value)}
                        />
                        {error && (
                          <div className="font12-m text-red" style={{ marginTop: 4 }}>
                            * {typeof error === "string" ? error : "Please Explain Your Business."}
                          </div>
                        )}
                      </div>
                      <div className={style.rcmndtnDividerRow}>
                        <span className={style.rcmndtnDividerLine} />
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="7" viewBox="0 0 18 7" fill="none" aria-hidden="true">
                          <path fillRule="evenodd" clipRule="evenodd" d="M3.02753 2.65843C3.40811 2.65843 3.71662 2.34991 3.71662 1.96934C3.71662 1.58876 4.02514 1.28025 4.40571 1.28025H5.90462C6.25801 1.28025 6.54449 0.993768 6.54449 0.640378C6.54449 0.286989 6.83097 0.000509739 7.18436 0.000509739L9.94443 0.000509739C10.2978 0.000509739 10.5843 0.286989 10.5843 0.640378C10.5843 0.993768 10.8708 1.28025 11.2242 1.28025H13.0463C13.4268 1.28025 13.7354 1.58876 13.7354 1.96934C13.7354 2.34991 14.0439 2.65843 14.4244 2.65843H16.3084C16.7615 2.65843 17.1288 3.02571 17.1288 3.47877C17.1288 3.93183 16.7615 4.29912 16.3084 4.29912H14.4244C14.0439 4.29912 13.7354 4.60763 13.7354 4.9882C13.7354 5.36878 13.4268 5.67729 13.0463 5.67729H11.2242C10.8708 5.67729 10.5843 5.96377 10.5843 6.31716C10.5843 6.67055 10.2978 6.95703 9.94443 6.95703L7.18436 6.95703C6.83097 6.95703 6.54449 6.67055 6.54449 6.31716C6.54449 5.96377 6.25801 5.67729 5.90462 5.67729H4.40571C4.02514 5.67729 3.71662 5.36878 3.71662 4.9882C3.71662 4.60763 3.40811 4.29912 3.02754 4.29912H0.820346C0.367282 4.29912 0 3.93183 0 3.47877C0 3.02571 0.367281 2.65843 0.820345 2.65843H3.02753ZM6.94847 3.46262C6.94847 3.85211 7.26422 4.16786 7.65371 4.16786H9.55588C9.94537 4.16786 10.2611 3.85211 10.2611 3.46262C10.2611 3.07313 9.94537 2.75738 9.55588 2.75738H7.65371C7.26422 2.75738 6.94847 3.07313 6.94847 3.46262Z" fill="#FF7700"/>
                        </svg>
                        <span className={style.rcmndtnDividerLine} />
                      </div>
                      <div className={style.rcmndtnFrmSbmtBtn}>
                        {!isDashboardUser && (
                          <ButtonItem
                            title="Back"
                            type="button"
                            onClick={() => {
                              setError(false);
                              setRecommendationStepActive(true);
                            }}
                            variante="ghost"
                            size="medium"
                            disabled={loading}
                          />
                        )}
                        <ButtonItem
                          title="Submit"
                          type="button"
                          onClick={goToRecommendationResultPage}
                          variante="secondary"
                          size="medium"
                          disabled={loading}
                          rightIcon={<ArrowRight />}
                        />
                      </div>
                    </div>
                  )}
                </Form>
              </div>
            </div>
          </div>

        </div>
      </div>
      {show ? <div className={`${style.rcmndtnMdlOverlay}`}></div> : null}
    </>
  );
}
