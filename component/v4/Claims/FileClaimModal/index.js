import React, { useContext, useMemo, useState } from "react";
import Image from "next/image";
import { Modal } from "react-bootstrap";
import { toast } from "react-toastify";

import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";

import StateContext from "@/StateContext";
import { phoneNumberPattern } from "@/utils";
import { fileClaimAPI, verifyClaimAPI } from "@/services/claimService";

import style from "./style.module.css";

/* Stepper stages — steps 3 & 4 both live in the "Confirm Account" stage. */
const STAGES = ["Edit Details", "Confirm Policy", "Confirm Account"];

const TITLES = {
  1: "File a Claim or Incident",
  2: "File a Claim or Incident",
  3: "Verify your Account",
  4: "Verify your Account",
  5: "Claim Filed!",
};

/* Which stage index is "active" for a given step (used by the stepper). */
const STEP_STAGE = { 1: 0, 2: 1, 3: 2, 4: 2, 5: 3 };

const EMPTY_FORM = {
  name: "",
  emailAddress: "",
  phoneNumber: "",
  companyName: "",
  insuranceType: "",
  policyNumber: "",
  otp: "",
};

export default function FileClaimModal({ show, onClose }) {
  const { productGroups } = useContext(StateContext);

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [selectedProduct, setSelectedProduct] = useState({});
  const [claimId, setClaimId] = useState(null);
  const [errors, setErrors] = useState({});
  const [wrongOtp, setWrongOtp] = useState(false);
  const [loading, setLoading] = useState(false);

  const productList = useMemo(
    () =>
      (productGroups || []).reduce(
        (acc, group) => [...acc, ...(group.products || [])],
        []
      ),
    [productGroups]
  );

  const setField = (name, value) => {
    setErrors((prev) => ({ ...prev, [name]: "" }));
    if (name === "phoneNumber") {
      value = value[0] === "0" ? value.substring(1) : value;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleChange = (e) => setField(e.target.name, e.target.value);

  const resetAndClose = () => {
    setStep(1);
    setFormData(EMPTY_FORM);
    setSelectedProduct({});
    setClaimId(null);
    setErrors({});
    setWrongOtp(false);
    setLoading(false);
    onClose?.();
  };

  /* ── Validation ── */
  const validatePhone = (errs) => {
    if (!formData.phoneNumber) {
      errs.phoneNumber = "Phone Number is required";
    } else if (formData.phoneNumber.length !== 10) {
      errs.phoneNumber = "Phone Number should be 10 digits";
    } else if (phoneNumberPattern.test(formData.phoneNumber)) {
      errs.phoneNumber = "Phone Number should start with 5, 6, 7, 8 or 9";
    }
  };

  const validateStep1 = () => {
    const errs = {};
    if (!formData.name) errs.name = "Name is required";
    if (!formData.emailAddress) errs.emailAddress = "Email is required";
    validatePhone(errs);
    if (!formData.companyName) errs.companyName = "Company name is required";
    return errs;
  };

  const validateStep2 = () => {
    const errs = {};
    if (!formData.insuranceType) errs.insuranceType = "Insurance Policy is required";
    if (!formData.policyNumber) errs.policyNumber = "Policy Number is required";
    return errs;
  };

  /* ── Step transitions ── */
  const goNextFromForm = (validator) => {
    const errs = validator();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setStep((s) => s + 1);
  };

  const sendOtp = async () => {
    const errs = {};
    validatePhone(errs);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    try {
      const body = {
        name: formData.name,
        email: formData.emailAddress.toLowerCase(),
        mobile: formData.phoneNumber,
        company_name: formData.companyName,
        product_id: formData.insuranceType,
        policy_number: formData.policyNumber,
      };
      const res = await fileClaimAPI(body);
      if (res.status === 201) {
        const data = await res.json();
        setClaimId(data.id);
        setStep(4);
      } else {
        const err = await res.json();
        toast.error(err.error || "Something went wrong. Please try again.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (formData.otp.length !== 6) {
      setErrors({ otp: "OTP should be 6 digits" });
      return;
    }
    setLoading(true);
    setWrongOtp(false);
    try {
      const res = await verifyClaimAPI({
        file_a_claim_id: claimId,
        mobile: formData.phoneNumber,
        otp: formData.otp,
      });
      if (res.status === 201) {
        setStep(5);
      } else {
        const err = await res.json();
        setWrongOtp(true);
        toast.error(err.error || "Incorrect OTP");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    if (loading) return;
    setErrors({});
    setWrongOtp(false);
    if (step === 4) {
      // returning from OTP → mobile confirm so a wrong number can be fixed
      setFormData((prev) => ({ ...prev, otp: "" }));
      setStep(3);
    } else if (step > 1) {
      setStep((s) => s - 1);
    }
  };

  const handlePrimary = () => {
    if (loading) return;
    if (step === 1) goNextFromForm(validateStep1);
    else if (step === 2) goNextFromForm(validateStep2);
    else if (step === 3) sendOtp();
    else if (step === 4) verifyOtp();
    else if (step === 5) resetAndClose();
  };

  const primaryLabel = {
    1: "Continue",
    2: "Continue",
    3: "Send OTP",
    4: "Verify OTP",
    5: "Close",
  }[step];

  const primaryDisabled = step === 4 && formData.otp.length !== 6;

  return (
    <Modal
      show={show}
      onHide={resetAndClose}
      centered
      dialogClassName={style.dialog}
      contentClassName={style.contentReset}
    >
      <div className={style.card}>
        <div className={style.body}>
          {/* Header */}
          <div className={style.header}>
            <div className={style.headerLeft}>
              {step > 1 && step !== 5 && (
                <button
                  type="button"
                  className={style.iconBtn}
                  onClick={goBack}
                  aria-label="Go back"
                >
                  <ChevronLeftIcon />
                </button>
              )}
              <h2 className={style.title}>{TITLES[step]}</h2>
            </div>
            {step !== 5 && (
              <button
                type="button"
                className={style.iconBtn}
                onClick={resetAndClose}
                aria-label="Close"
              >
                <CrossIcon />
              </button>
            )}
          </div>

          <div className={style.divider} />

          {/* Step content */}
          <div className={`${style.content} ${step === 2 ? style.contentNoOverflow : ""}`}>
            {step === 1 && (
              <>
                <Field
                  label="Enter Name"
                  required
                  name="name"
                  placeholder="Enter Full Name"
                  value={formData.name}
                  valid={!!formData.name}
                  onChange={handleChange}
                  error={errors.name}
                  disabled={loading}
                />
                <Field
                  label="Email Address"
                  required
                  name="emailAddress"
                  type="email"
                  placeholder="Enter Email Address"
                  value={formData.emailAddress}
                  valid={!!formData.emailAddress}
                  onChange={handleChange}
                  error={errors.emailAddress}
                  disabled={loading}
                />
                <PhoneField
                  label="Phone Number"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  error={errors.phoneNumber}
                  disabled={loading}
                  showValid
                />
                <Field
                  label="Company Name"
                  required
                  name="companyName"
                  placeholder="Enter Registered Company Name"
                  value={formData.companyName}
                  valid={!!formData.companyName}
                  onChange={handleChange}
                  error={errors.companyName}
                  disabled={loading}
                />
              </>
            )}

            {step === 2 && (
              <>
                <div className={style.field}>
                  <span className={style.fieldLabel}>
                    Insurance Policy<span className={style.req}>*</span>
                  </span>
                  <div className={`${style.fieldWrap} ${style.policyField}`}>
                    <SelectSearch
                      options={productList.map((item) => ({
                        ...item,
                        value: item.id,
                      }))}
                      search
                      name="insuranceType"
                      placeholder="Search Your Type of Insurance Policy"
                      value={formData.insuranceType}
                      onChange={(value, option) => {
                        setSelectedProduct(option);
                        setField("insuranceType", value);
                      }}
                    />
                    <span className={`${style.checkIcon} ${formData.insuranceType ? "" : style.checkIconMuted}`}>
                      <CheckIcon />
                    </span>
                  </div>
                  {errors.insuranceType && (
                    <span className={style.fieldError}>{errors.insuranceType}</span>
                  )}
                </div>
                <Field
                  label="Policy Number"
                  required
                  name="policyNumber"
                  placeholder="Enter Policy Number"
                  value={formData.policyNumber}
                  valid={!!formData.policyNumber}
                  onChange={handleChange}
                  error={errors.policyNumber}
                  disabled={loading}
                />
              </>
            )}

            {step === 3 && (
              <PhoneField
                label="Enter Mobile Number"
                value={formData.phoneNumber}
                onChange={handleChange}
                error={errors.phoneNumber}
                disabled={loading}
                showValid
              />
            )}

            {step === 4 && (
              <>
                <p className={style.otpMsg}>
                  OTP has been sent to <b>+91-{formData.phoneNumber}</b>. It is
                  valid for 5 mins.
                </p>
                <Field
                  label="Enter One Time Password"
                  required
                  name="otp"
                  type="number"
                  placeholder="Enter 6 Digit OTP"
                  value={formData.otp}
                  valid={formData.otp.length === 6}
                  onChange={(e) => {
                    if (e.target.value.length <= 6) handleChange(e);
                  }}
                  error={wrongOtp ? "Incorrect OTP" : errors.otp}
                  disabled={loading}
                />
              </>
            )}

            {step === 5 && (
              <>
                <p className={style.successSub}>
                  Your claim is confirmed. Please check your WhatsApp for the
                  details.
                </p>
                <div className={style.successCard}>
                  <Image
                    src="/v4/claims-modal/claim-filed-illustration.webp"
                    alt="Your claim is filed with BimaKavach"
                    width={475}
                    height={247}
                    className={style.successImg}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={style.footer}>
          <Stepper activeStage={STEP_STAGE[step]} />
          {step === 5 ? (
            <button type="button" className={style.btnSecondary} onClick={resetAndClose}>
              Close
            </button>
          ) : (
            <button
              type="button"
              className={`${style.btnPrimary} ${primaryDisabled ? style.btnDisabled : ""}`}
              onClick={handlePrimary}
              disabled={primaryDisabled || loading}
            >
              {loading ? <span className={style.spinner} /> : primaryLabel}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}

/* ── Stepper ── */
function Stepper({ activeStage }) {
  return (
    <div className={style.stepper}>
      {STAGES.map((label, i) => {
        const isDone = i < activeStage;
        const isActive = i === activeStage;
        const pillClass = isActive
          ? style.stepPillActive
          : isDone
          ? style.stepPillDone
          : "";
        return (
          <React.Fragment key={label}>
            {i > 0 && <span className={style.stepConnector} aria-hidden="true" />}
            <span className={`${style.stepPill} ${pillClass}`}>
              <span className={style.stepDot}>
                <span className={style.stepDotInner} />
              </span>
              {isActive && <span className={style.stepLabel}>{label}</span>}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ── Field ── */
function Field({
  label,
  required,
  name,
  type = "text",
  placeholder,
  value,
  valid,
  onChange,
  error,
  disabled,
}) {
  return (
    <div className={style.field}>
      <span className={style.fieldLabel}>
        {label}
        {required && <span className={style.req}>*</span>}
      </span>
      <div className={style.fieldWrap}>
        <input
          className={style.fieldInput}
          type={type}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          autoComplete="off"
        />
        <span className={`${style.checkIcon} ${valid ? "" : style.checkIconMuted}`}>
          <CheckIcon />
        </span>
      </div>
      {error && <span className={style.fieldError}>{error}</span>}
    </div>
  );
}

/* ── Phone field (with +91 prefix) ── */
function PhoneField({ label, value, onChange, error, disabled, showValid }) {
  const valid = value.length === 10;
  return (
    <div className={style.field}>
      <span className={style.fieldLabel}>
        {label}
        <span className={style.req}>*</span>
      </span>
      <div className={style.fieldWrap}>
        <span className={style.phonePrefix}>
          +91
          <span className={style.phonePrefixDivider} />
        </span>
        <input
          className={style.fieldInput}
          type="number"
          name="phoneNumber"
          placeholder="0000 000 00"
          value={value}
          onChange={(e) => {
            if (e.target.value.length <= 10) onChange(e);
          }}
          disabled={disabled}
          autoComplete="off"
        />
        {showValid && (
          <span className={`${style.checkIcon} ${valid ? "" : style.checkIconMuted}`}>
            <CheckIcon />
          </span>
        )}
      </div>
      {error && <span className={style.fieldError}>{error}</span>}
    </div>
  );
}

/* ── Icons ── */
function CrossIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M7.5 2.5L4 6L7.5 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="8" fill="currentColor" />
      <path d="M4.5 8.2L7 10.5L11.5 5.5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 7v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="8" cy="5" r="0.9" fill="currentColor" />
    </svg>
  );
}
