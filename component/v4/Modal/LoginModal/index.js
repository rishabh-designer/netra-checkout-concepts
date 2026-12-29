import React, { useContext } from "react";
import { Modal, Form } from "react-bootstrap";
import Link from "next/link";

import { NEXT_IMAGE_BASE_URL } from "@/utils";
import StateContext from "@/StateContext";

import FloatInput from "@/component/v3/FormElements/FloatInput";
import ButtonItem from "@/component/v3/Button";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import CrossIcon from "@/component/v4/Icons/CrossIcon";
import useBootstrapModalScrollRecovery from "@/component/utils/useBootstrapModalScrollRecovery";

import useLoginFlow from "./useLoginFlow";
import style from "./style.module.css";

/** BimaKavach logomark (Figma 5510:118223). */
function BkLogomark() {
  return (
    <svg width="52" height="48" viewBox="0 0 52 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M10.1778 5.17981C10.2607 4.70984 10.669 4.36719 11.1462 4.36719H48.3612C48.9726 4.36719 49.4358 4.91915 49.3296 5.52123L42.8142 42.482C42.7314 42.952 42.3231 43.2946 41.8458 43.2946H4.63082C4.01946 43.2946 3.55628 42.7427 3.66242 42.1406L10.1778 5.17981Z" fill="#4100CF" />
      <g clipPath="url(#clip0_5510_118223)">
        <path d="M34.0321 36.5041C34.1222 35.9469 34.2241 35.3917 34.324 34.8364C34.328 34.7757 34.3485 34.7179 34.3838 34.669C34.662 34.4046 34.9432 34.1451 35.2312 33.8787C35.2439 33.8669 35.2596 33.8562 35.2753 33.8483C35.3674 33.8033 35.4781 33.8415 35.5231 33.9326C35.9395 34.7972 36.3558 35.6629 36.7722 36.5286C36.7976 36.6148 36.8789 36.6725 36.9691 36.6677C37.9752 36.6598 37.4648 36.6677 38.4709 36.6598C38.5316 36.6598 38.4464 36.559 38.4307 36.5315C37.8311 35.3388 37.2345 34.1441 36.6301 32.9543C36.5704 32.8387 36.6301 32.7946 36.6977 32.7329C37.5353 31.9593 38.3739 31.1857 39.2134 30.415L39.2193 30.4111C39.2565 30.3768 39.3447 30.2985 39.3349 30.2593H39.1605C38.607 30.2583 38.0545 30.2642 37.5 30.2583C37.3835 30.2525 37.2698 30.2965 37.1875 30.3798C36.4175 31.1142 35.6475 31.8447 34.8756 32.5733C34.8315 32.6135 34.7854 32.6517 34.7071 32.7212C34.8472 31.9182 34.9794 31.1524 35.1136 30.3798C35.1136 30.3749 35.1156 30.369 35.1156 30.3631C35.1156 30.3122 35.0744 30.2711 35.0235 30.2711H33.7265C33.6814 30.2711 33.6432 30.3044 33.6363 30.3494C33.2641 32.4529 32.8928 34.5466 32.5195 36.6539C32.6214 36.6608 33.3003 36.6794 33.6128 36.6794C33.9488 36.6794 34.0027 36.6814 34.0321 36.5022V36.5041Z" fill="white" />
        <path d="M31.3717 33.5188V33.5168C31.3551 33.506 31.3404 33.4913 31.3296 33.4747C31.2885 33.4101 31.3071 33.3239 31.3717 33.2828C31.889 32.9713 32.2025 32.4092 32.1946 31.806C32.1799 30.9844 31.5608 30.2656 30.3215 30.2656H27.412C27.3444 30.2656 27.2866 30.3136 27.2749 30.3802L26.2031 36.4781C26.2022 36.4859 26.2012 36.4948 26.2012 36.5026C26.2012 36.579 26.2639 36.6416 26.3403 36.6407H29.1999C30.4959 36.6407 31.7322 36.2588 31.9791 34.974C32.1045 34.4089 31.8615 33.8262 31.3717 33.5178V33.5188ZM29.3948 35.5929H27.6853C27.6765 35.5929 27.6687 35.5929 27.6599 35.5909C27.5844 35.5762 27.5345 35.5037 27.5482 35.4274L27.8235 33.9927C27.8362 33.9271 27.893 33.8801 27.9596 33.8791H29.6848V33.8811C30.1501 33.8811 30.733 34.1181 30.7428 34.6547C30.7526 35.4176 29.9228 35.5909 29.3948 35.5909V35.5929ZM29.8768 32.8264H28.2026C28.1938 32.8264 28.1849 32.8264 28.1771 32.8245C28.1017 32.8107 28.0517 32.7383 28.0654 32.6629L28.2888 31.4202C28.3005 31.3536 28.3583 31.3056 28.425 31.3056H30.1325C30.7222 31.3056 31.0347 31.5798 31.0347 31.9989C31.0347 32.4181 30.6429 32.8274 29.8768 32.8274V32.8264Z" fill="white" />
      </g>
      <mask id="mask0_5510_118223" style={{ maskType: "alpha" }} maskUnits="userSpaceOnUse" x="3" y="4" width="47" height="40">
        <path d="M10.1778 5.17981C10.2607 4.70984 10.669 4.36719 11.1462 4.36719H48.3612C48.9726 4.36719 49.4358 4.91915 49.3296 5.52123L42.8142 42.482C42.7314 42.952 42.3231 43.2946 41.8458 43.2946H4.63082C4.01946 43.2946 3.55628 42.7427 3.66242 42.1406L10.1778 5.17981Z" fill="#0E2B72" />
      </mask>
      <g mask="url(#mask0_5510_118223)">
        <path d="M8.35938 43.4905C11.7194 24.5712 29.8894 9.23438 48.9438 9.23438" stroke="white" strokeWidth="1.55427" strokeMiterlimit="10" />
      </g>
      <defs>
        <clipPath id="clip0_5510_118223">
          <rect width="13.136" height="6.42303" fill="white" transform="translate(26.2012 30.2578)" />
        </clipPath>
      </defs>
    </svg>
  );
}

/** Orange "stitch" divider glyph (Figma 5510:118229). */
function StitchIcon() {
  return (
    <svg width="20" height="8" viewBox="0 0 15 6" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2.61125 2.29245C2.93949 2.29245 3.20559 2.02636 3.20559 1.69811C3.20559 1.36987 3.47168 1.10377 3.79993 1.10377H5.09274C5.39754 1.10377 5.64462 0.856685 5.64462 0.551887C5.64462 0.247089 5.89171 0 6.19651 0H8.57707C8.88187 0 9.12896 0.247089 9.12896 0.551887C9.12896 0.856685 9.37605 1.10377 9.68085 1.10377H11.2524C11.5806 1.10377 11.8467 1.36987 11.8467 1.69811C11.8467 2.02636 12.1128 2.29245 12.4411 2.29245H14.066C14.4568 2.29245 14.7736 2.60923 14.7736 3C14.7736 3.39077 14.4568 3.70755 14.066 3.70755H12.4411C12.1128 3.70755 11.8467 3.97364 11.8467 4.30189C11.8467 4.63013 11.5806 4.89623 11.2524 4.89623H9.68085C9.37605 4.89623 9.12896 5.14331 9.12896 5.44811C9.12896 5.75291 8.88187 6 8.57707 6H6.19651C5.89171 6 5.64462 5.75291 5.64462 5.44811C5.64462 5.14331 5.39754 4.89623 5.09274 4.89623H3.79993C3.47168 4.89623 3.20559 4.63013 3.20559 4.30189C3.20559 3.97364 2.93949 3.70755 2.61125 3.70755H0.707547C0.316779 3.70755 0 3.39077 0 3C0 2.60923 0.31678 2.29245 0.707547 2.29245H2.61125ZM5.99306 2.98607C5.99306 3.32201 6.26539 3.59434 6.60133 3.59434H8.24194C8.57788 3.59434 8.85021 3.32201 8.85021 2.98607C8.85021 2.65013 8.57788 2.3778 8.24194 2.3778H6.60133C6.26539 2.3778 5.99306 2.65013 5.99306 2.98607Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Global login modal triggered by the header "Login" CTAs.
 * Mirrors the /dashboard/login + /dashboard/otp flow but keeps the user
 * inside a single modal: enter mobile/email → receive OTP → verify → land
 * on the dashboard. Visibility is driven by `showLoginPopup` in StateContext.
 */
export default function LoginModal() {
  const { showLoginPopup, setShowLoginPopup } = useContext(StateContext);
  useBootstrapModalScrollRecovery(showLoginPopup);

  const handleClose = () => setShowLoginPopup(false);
  const {
    step,
    loginWithEmail,
    toggleEmail,
    value: mobileNumber,
    setValue,
    sentTo: emailSent,
    errors,
    isValid,
    loading,
    sendOtp: postData,
    otp,
    setOtpValue,
    submitOtp: handleOtpSubmit,
    wrongOtp,
    otpError,
    isLinkDisabled,
    remainingTime,
    resendOtp,
    editNumber,
  } = useLoginFlow({ open: !!showLoginPopup, onClose: handleClose });

  const handleChange = (event) => setValue(event.target.value);
  const handleChangeOtp = (event) => setOtpValue(event.target.value);

  const isOtpStep = step === "otp";

  return (
    <Modal
      show={!!showLoginPopup}
      onHide={handleClose}
      centered
      backdropClassName={style.loginBackdrop}
      dialogClassName={style.loginDialog}
      contentClassName={style.loginContent}
    >
      <Modal.Body className={style.loginBody}>
        {/* ── Left media panel ── */}
        <div className={style.media} aria-hidden="true">
          <div className={style.mediaInner}>
            <img
              src={`https://${NEXT_IMAGE_BASE_URL}/2026/dashboard/login.webp`}
              alt=""
              className={style.mediaImg}
              loading="lazy"
            />
            <span className={style.mediaFade} />
          </div>
        </div>

        {/* ── Right content panel ── */}
        <div className={style.formCol}>
          <div className={style.contentTop}>
            <div className={style.brand}>
                <img
                  src={`https://${NEXT_IMAGE_BASE_URL}/2026/dashboard/bk.dashboard.logo.webp`}
                  alt="Bimakendra Logo"
                  width={52}
                  height={48}
                  loading="lazy"
                />
              <div className={style.titleBlock}>
                <h3 className={style.title}>
                  {isOtpStep
                    ? `Verify Your ${loginWithEmail ? "Email Address" : "Mobile Number"}`
                    : "Login to Bima Kendra"}
                </h3>
                <p className={style.subtitle}>
                  {isOtpStep
                    ? `OTP sent to ${emailSent}`
                    : "Enter your account and secure your business"}
                </p>
              </div>
            </div>

            <div className={style.divider} aria-hidden="true">
              <span className={style.dividerLine} />
              <span className={style.dividerIcon}>
                <StitchIcon />
              </span>
              <span className={style.dividerLine} />
            </div>

            {isOtpStep ? (
              <Form className={style.form} onSubmit={handleOtpSubmit}>
                <FloatInput
                  label="Your 6-digit OTP"
                  onChange={handleChangeOtp}
                  type="number"
                  name="otp"
                  value={otp || ""}
                  placeholder="&nbsp;"
                  errors={wrongOtp ? otpError || "Incorrect OTP" : null}
                  validationType={otp?.length === 6}
                  isValid={otp?.length === 6}
                  customClass="mb-0"
                />
                <div className={style.resend}>
                  <p className="font14-m m-0">
                    Didn&apos;t receive the OTP yet? &nbsp;
                    {isLinkDisabled ? (
                      <>
                        Please wait for{" "}
                        <span className="text-blue">{remainingTime} seconds</span>
                      </>
                    ) : (
                      <span
                        className="font14-b d-inline-block text-blue"
                        onClick={resendOtp}
                        style={{ cursor: "pointer" }}
                      >
                        Resend OTP
                      </span>
                    )}
                  </p>
                </div>
                <div className={style.actions}>
                  <ButtonItem
                    title="Verify & Log In"
                    variante="secondary"
                    size="medium"
                    rightIcon={<ArrowRight />}
                    disabled={loading || otp?.length !== 6}
                    loading={loading}
                    onClick={handleOtpSubmit}
                  />
                  <button
                    type="button"
                    className={style.linkBtn}
                    onClick={editNumber}
                  >
                    {"Edit " + (loginWithEmail ? "Email Address" : "Mobile Number")}
                  </button>
                </div>
              </Form>
            ) : (
              <Form className={style.form} onSubmit={postData}>
                <FloatInput
                  label={loginWithEmail ? "Your Email Address" : "Your Mobile Number"}
                  onChange={handleChange}
                  value={mobileNumber}
                  type={loginWithEmail ? "text" : "number"}
                  name="mobile"
                  prefix={loginWithEmail ? "" : "+91"}
                  placeholder="&nbsp;"
                  errors={errors?.mobileNumber}
                  validationType="none"
                  isValid={isValid}
                  onKeyDown={(e) => {
                    if (
                      !loginWithEmail &&
                      ["e", "E", "+", "-", "."].includes(e.key)
                    ) {
                      e.preventDefault();
                    }
                  }}
                  customClass="mb-0"
                />
                <div className={style.actions}>
                  <ButtonItem
                    title="Send OTP"
                    variante="secondary"
                    size="medium"
                    rightIcon={<ArrowRight />}
                    loading={loading}
                    onClick={postData}
                  />
                  <button
                    type="button"
                    className={style.linkBtn}
                    onClick={toggleEmail}
                  >
                    {loginWithEmail
                      ? "Use Mobile Number Instead"
                      : "Use Email Address Instead"}
                  </button>
                </div>
              </Form>
            )}
          </div>

          <p className={style.terms}>
            By continuing, I acknowledge the{" "}
            <Link href="/privacy-policy" target="_blank" className={style.termsLink}>
              Privacy Policy
            </Link>{" "}
            and agree to the{" "}
            <Link href="/terms-and-conditions" target="_blank" className={style.termsLink}>
              Terms of Use
            </Link>
            .
          </p>
        </div>

        {/* ── Close ── */}
        <button
          type="button"
          className={style.closeBtn}
          onClick={handleClose}
          aria-label="Close"
        >
          <CrossIcon />
        </button>
      </Modal.Body>
    </Modal>
  );
}
