import React, { useEffect, useState } from "react";
import { Form } from "react-bootstrap";

import ReviewEditModal from "./ReviewEditModal";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import ButtonItem from "@/component/v3/Button";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

export default function HdfcKycOtpModal({
  show,
  handleClose,
  details,
  onVerify,
  loading,
}) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (show) {
      setOtp("");
      setError("");
    }
  }, [show]);

  const handleSubmit = () => {
    if (!otp || otp.length !== 6) {
      setError("OTP should be 6 digits");
      return;
    }

    setError("");
    onVerify?.(otp);
  };

  return (
    <ReviewEditModal
      show={show}
      handleClose={handleClose}
      title="HDFC KYC Verification"
      footerButton={
        <div
          style={{
            backgroundColor: "var(--whiteBg)",
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            padding: "24px",
            borderTop: "1px solid var(--greyBg)",
            boxShadow: "0 8px 24px 0 #A9ACB199",
            zIndex: 9,
          }}
        >
          <ButtonItem
            id="hdfc-kyc-otp-verify-btn"
            title="Verify OTP"
            size="medium"
            isFontNormal={true}
            variante="secondary"
            rightIcon={<ArrowRight />}
            onClick={handleSubmit}
            className="w-100"
            loading={loading}
            disabled={loading || otp.length !== 6}
          />
        </div>
      }
    >
      <Form
        id="hdfcKycOtpVerifyForm"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        {details?.otp_message && (
          <p className="font14-m text-black-regular mb-4">
            {details.otp_message}
          </p>
        )}
        <FloatInput
          name="hdfc_kyc_otp"
          label="Your 6-Digit OTP"
          type="number"
          maxLength={6}
          value={otp}
          required={true}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleSubmit();
            }
          }}
          onChange={(event) => {
            const value = event?.target?.value || "";
            if (value.length > 6) return;
            setError("");
            setOtp(value);
          }}
          isValid={otp.length === 6}
          validationType="otp"
          errors={error}
          customClass="mb-4"
        />
      </Form>
    </ReviewEditModal>
  );
}
