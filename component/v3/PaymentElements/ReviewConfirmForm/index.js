import React from "react";
import Link from "next/link";

import { Form } from "react-bootstrap";

import FormLayout from "@/component/v3/ProductElements/ProductBannerForm/FormLayout";
import FormBody from "@/component/v3/FormElements/FormBody";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import ButtonItem from "@/component/v3/Button";

import ArrowRight from "@/component/v3/Icons/ArrowRight";
import CountdownTimer from "./CountdownTimer";
import useReviewConfirmFlow from "./useReviewConfirmFlow";

export default function ReviewConfirmForm(props) {
  const {
    onClick,
    handleSubmit,
    enableMixpanelTracking = false,
    is_mobile_verify,
    isLoginUser = false,
    quoteUuid = "",
  } = props;
  const {
    contact,
    setContact,
    contactLocked,
    otp,
    setOtpValue,
    loading,
    isValid,
    errors,
    sendCode: handleSendOTP,
    verifyCode: handleSecureAccountToggle,
    goBack: handleOTPToggle,
    step,
  } = useReviewConfirmFlow({
    isMobileVerify: is_mobile_verify,
    isLoginUser,
    enableMixpanelTracking,
    quoteUuid,
    onBack: onClick,
    handleSubmit,
  });
  const isOTPActive = step === "contact";

  return (
    <>
      <FormLayout
        backButton={true}
        handleBackButton={handleOTPToggle}
        heading={
          is_mobile_verify ? "One Last Step" : "Quick Email Verification"
        }
        description={
          is_mobile_verify
            ? "Verify your mobile number & view your quotes"
            : "Complete this step to get quotes on your email"
        }
        showFooter={false}
        showFooterInfo={true}
      >
        {isOTPActive ? (
          <>
            <FormBody>
              <Form
                id="userMobileVerifyForm"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendOTP();
                }}
              >
                <FloatInput
                  name={is_mobile_verify ? "mobile" : "email"}
                  label={is_mobile_verify ? "Mobile Number" : "Email Address"}
                  type={is_mobile_verify ? "number" : "email"}
                  value={contact}
                  required={true}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSendOTP();
                    }
                  }}
                  onChange={(event) => setContact(event?.target?.value)}
                  isValid={isValid.phoneNumber}
                  validationType="mobile"
                  errors={errors.phoneNumber}
                  customClass="mb-4"
                  disabled={contactLocked}
                />
                <ButtonItem
                  id="user-mobile-continue-btn"
                  title="Send OTP"
                  variante="orange"
                  size="big"
                  rightIcon={<ArrowRight />}
                  loading={loading}
                  disabled={contact ? false : true}
                  onClick={handleSendOTP}
                  className="w-100"
                />
              </Form>
            </FormBody>
          </>
        ) : (
          <>
            <FormBody>
              <Form
                id="userOTPVerifyForm"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSecureAccountToggle();
                }}
              >
                <p className="font14-m text-black-regular mb-4">
                  OTP has been sent to{" "}
                  <Link
                    className="text-blue text-decoration-underline"
                    href={`tel:${contact}`}
                  >
                    {contact}
                  </Link>
                  .{" "}
                  <CountdownTimer
                    onResend={handleSendOTP}
                    autoResetAfterResend
                  />
                </p>
                <FloatInput
                  name="otp"
                  label="Your 6-Digit OTP"
                  type="number"
                  maxLength={6}
                  value={otp}
                  required={true}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSecureAccountToggle();
                    }
                  }}
                  onChange={(event) => setOtpValue(event?.target?.value)}
                  isValid={isValid.otp}
                  validationType="otp"
                  errors={errors.otp}
                  customClass="mb-4"
                />
                <ButtonItem
                  id="user-otp-verify-continue-btn"
                  title="Submit OTP"
                  variante="orange"
                  size="big"
                  rightIcon={<ArrowRight />}
                  loading={loading}
                  disabled={otp ? false : true}
                  onClick={handleSecureAccountToggle}
                  className="w-100"
                />
              </Form>
            </FormBody>
          </>
        )}
      </FormLayout>
    </>
  );
}
