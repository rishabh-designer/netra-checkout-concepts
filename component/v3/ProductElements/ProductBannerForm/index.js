import React, { useEffect, useState } from "react";

import { Form } from "react-bootstrap";

import FormHeader from "@/component/v3/FormElements/FormHeader";
import FormBody from "@/component/v3/FormElements/FormBody";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import ButtonItem from "@/component/v3/Button";
import BusinessNameDropDown from "@/component/v3/FormElements/BusinessNameDropDown";

import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";
import FormLayout from "./FormLayout";
import useLeadFlow from "./useLeadFlow";
import Image from "next/image";

const FormDivider = () => (
  <div className={style.formDivider} aria-hidden="true">
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="7" viewBox="0 0 18 7" fill="none">
      <path fillRule="evenodd" clipRule="evenodd" d="M3.02753 2.65843C3.40811 2.65843 3.71662 2.34991 3.71662 1.96934C3.71662 1.58876 4.02514 1.28025 4.40571 1.28025H5.90462C6.25801 1.28025 6.54449 0.993768 6.54449 0.640378C6.54449 0.286989 6.83097 0.000509739 7.18436 0.000509739L9.94443 0.000509739C10.2978 0.000509739 10.5843 0.286989 10.5843 0.640378C10.5843 0.993768 10.8708 1.28025 11.2242 1.28025H13.0463C13.4268 1.28025 13.7354 1.58876 13.7354 1.96934C13.7354 2.34991 14.0439 2.65843 14.4244 2.65843H16.3084C16.7615 2.65843 17.1288 3.02571 17.1288 3.47877C17.1288 3.93183 16.7615 4.29912 16.3084 4.29912H14.4244C14.0439 4.29912 13.7354 4.60763 13.7354 4.9882C13.7354 5.36878 13.4268 5.67729 13.0463 5.67729H11.2242C10.8708 5.67729 10.5843 5.96377 10.5843 6.31716C10.5843 6.67055 10.2978 6.95703 9.94443 6.95703L7.18436 6.95703C6.83097 6.95703 6.54449 6.67055 6.54449 6.31716C6.54449 5.96377 6.25801 5.67729 5.90462 5.67729H4.40571C4.02514 5.67729 3.71662 5.36878 3.71662 4.9882C3.71662 4.60763 3.40811 4.29912 3.02754 4.29912H0.820346C0.367282 4.29912 0 3.93183 0 3.47877C0 3.02571 0.367281 2.65843 0.820345 2.65843H3.02753ZM6.94847 3.46262C6.94847 3.85211 7.26422 4.16786 7.65371 4.16786H9.55588C9.94537 4.16786 10.2611 3.85211 10.2611 3.46262C10.2611 3.07313 9.94537 2.75738 9.55588 2.75738H7.65371C7.26422 2.75738 6.94847 3.07313 6.94847 3.46262Z" fill="#FF7700"/>
    </svg>
  </div>
);

export default function ProductBanner({
  heading,
  setShowL1Question,
  showBadge,
  showPaperBadge,
  isEmailFieldHide = false,
  isEmailOptional = false,
  cover,
  startingPrice,
  icon,
  isLp = false,
  disableRedirect = false,
  onEmptyQuoteSelection,
  handleClose,
  blogURL,
  leadSource,
}) {
  const {
    formData,
    handleChange,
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
  } = useLeadFlow({
    setShowL1Question,
    isEmailFieldHide,
    isEmailOptional,
    disableRedirect,
    onEmptyQuoteSelection,
    blogURL,
    leadSource,
  });
  //Insurer Slider Autoplay Handle//
  const [isFormFocused, setIsFormFocused] = useState(false);
  const [isFormInteracted, setIsFormInteracted] = useState(false);

  useEffect(() => {
    const { name, phoneNumber, emailAddress } = formData;
    const isValueFilled = isEmailFieldHide
      ? name.trim() !== "" || phoneNumber.trim() !== ""
      : name.trim() !== "" ||
      phoneNumber.trim() !== "" ||
      emailAddress.trim() !== "";

    setIsFormInteracted(isValueFilled || isFormFocused);
  }, [formData, isFormFocused, isEmailFieldHide]);

  const handleFieldFocus = () => {
    setIsFormFocused(true);
  };

  return (
    <FormLayout
      backButton={isStepTwoActive}
      handleBackButton={() => {
        if(disableRedirect)
          return handleClose("close");
        updateSearchParam("step");
        setStepTwoActive(false);
        setStepOneActive(true);
      }}
      showBadge={isStepOneActive && showBadge}
      showPaperBadge={isStepOneActive && showPaperBadge}
      currentStep={isStepTwoActive ? 1 : 0}
      totalSteps={sectionWiseQuestion.length + 2}
      heading={
        isStepTwoActive
          ? "Tell Us Your Business Name"
          : heading || "Get Quotes in a Few Steps"
      }
      description={
        isStepTwoActive && "Please share your business name to continue"
      }
      cover={isStepTwoActive ? null : cover}
      startingPrice={isStepTwoActive ? null : startingPrice}
      insurerAutoplay={isFormInteracted}
      icon={icon}
      isLp={isLp}
    >
      <FormBody>
        {isStepTwoActive ? (
          <>
            <Form id="userPOCCompanyForm">
              <>
                <BusinessNameDropDown
                  companyValue={companyValue}
                  setCompanyValue={setCompanyValue}
                />
              </>
              <FormDivider />
              <ButtonItem
                id="user-form-continue-btn"
                title="Continue"
                variante="orange"
                size="big"
                rightIcon={<ArrowRight />}
                isFontNormal={true}
                disabled={
                  companyValue?.name || companyValue?.value ? false : true
                }
                loading={loading}
                className="w-100"
                onClick={handleStepTwoContinue}
              />
            </Form>
          </>
        ) : isStepOneActive ? (
          <>
            <Form id="userDetailForm">
              <div className={style.honeypotField} aria-hidden="true">
                <label htmlFor="product-form-website">Website</label>
                <input
                  id="product-form-website"
                  name="website"
                  type="text"
                  value={formData.website}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              <div className={style.lpFieldsWrap}>
                <FloatInput
                  name="name"
                  label="Enter Name"
                  type="text"
                  value={formData.name}
                  required={true}
                  onChange={handleChange}
                  errors={errors.name}
                  isValid={isValid.name}
                  placeholder="Full Name"
                  onFocus={handleFieldFocus}
                  customClass="mb-3"
                />
                {!isEmailFieldHide && (
                  <FloatInput
                    name="emailAddress"
                    label="Enter Email"
                    type="email"
                    value={formData.emailAddress}
                    required={isEmailOptional ? false : true}
                    errors={errors.emailAddress}
                    isValid={isValid.emailAddress}
                    onChange={handleChange}
                    placeholder="name@company.com"
                    onFocus={handleFieldFocus}
                    customClass="mb-3"
                  />
                )}
                <FloatInput
                  name="phoneNumber"
                  label="Enter Mobile Number"
                  type="number"
                  value={formData.phoneNumber}
                  required={true}
                  errors={errors.phoneNumber}
                  isValid={isValid.phoneNumber}
                  onChange={handleChange}
                  placeholder="00000 00000"
                  prefix="+91"
                  maxLength={10}
                  onFocus={handleFieldFocus}
                  customClass="mb-3"
                />
              </div>
              <div className={style.cyberRiskBanner}>
                <div className={style.cyberRiskBannerLeft}>
                  <span className={style.cyberRiskBannerIcon} aria-hidden="true">
                    <Image
                      src="/images/v4/cyber-risk-toggle-icon.png"
                      alt=""
                      width={16}
                      height={16}
                    />
                  </span>
                  <span className={style.cyberRiskBannerText}>
                    I want to explore BimaKavach&apos;s Cyber Risk Tools
                  </span>
                </div>
                <label className={style.cyberRiskToggle} htmlFor="cyberRiskInterest">
                  <input
                    type="checkbox"
                    id="cyberRiskInterest"
                    name="cyberRiskInterest"
                    checked={wantCyberRiskTools}
                    onChange={() => setWantCyberRiskTools((prev) => !prev)}
                  />
                  <span className={style.cyberRiskToggleTrack} aria-hidden="true" />
                </label>
              </div>
              {/* <div style={{ textAlign: "center" }}>
                <div className={style.lpTrustBadge}>
                  <i style={{ width: 16, height: 16, display: "flex", alignItems: "center", color: "#4100CF" }} aria-hidden="true">
                    <Image src={`/images/v4/shield-blue.svg`} alt="Trust Badge" width={16} height={16} />
                  </i>
                  <span>We are there every step of the way</span>
                </div>
              </div> */}
              <FormDivider />
        
              <ButtonItem
                id="user-form-get-quotes-btn"
                title="Buy Now"
                variante="orange"
                size="big"
                rightIcon={<ArrowRight />}
                disabled={loading}
                loading={loading}
                isFontNormal={true}
                onClick={postData}
                className="w-100"
              />
            </Form>
          </>
        ) : (
          <>
            <Form id="userOTPVerifyForm">
              <FormHeader>
                <div className={style.otpSubHdng}>
                  <p>
                    Please enter the 6 Digit OTP sent to{" "}
                    <span>+91-{formData.phoneNumber}</span>
                  </p>
                </div>
              </FormHeader>
              <FloatInput
                name="otp"
                label="OTP"
                type="number"
                value={formData.otp}
                required={true}
                onChange={handleChange}
                placeholder=""
                customClass="mb-4"
                errors={wrongOtp ? otpError || "Incorrect OTP" : errors.otp}
                validationType="otp"
                isValid={isValid.otp}
              />
              <FormDivider />
              <ButtonItem
                id="user-form-start-now-btn"
                title="Start Now"
                variante="secondary"
                size="big"
                rightIcon={<ArrowRight />}
                disabled={loading}
                loading={loading}
                isFontNormal={true}
                className="w-100"
                onClick={handleContinue}
              />
            </Form>
          </>
        )}
        {/* <FormUpdates
          icon={<WhatsAppIcon />}
          label="I want to get updates on WhatsApp"
          name="getUpdates"
        />
        <FormFooter spamTitle="No Spam" now={isStepOneActive ? 20 : 40} /> */}
      </FormBody>
    </FormLayout >
  );
}
