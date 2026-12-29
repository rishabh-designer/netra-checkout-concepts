"use client";

import { useEffect, useState } from "react";
import useReviewConfirmFlow from "@/component/v3/PaymentElements/ReviewConfirmForm/useReviewConfirmFlow";
import type { LoginContent } from "@netra/types/productPage";
import { PhoneOtpModal } from "../PhoneOtpModal";

/** Matches the classic form: a new code can be requested 5 minutes after the last. */
const RESEND_AFTER_MS = 5 * 60 * 1000;

type VerifiedUser = Record<string, unknown> & { authToken?: string; isMobileVerified?: boolean };

export interface VerifyPhoneModalProps {
  open: boolean;
  onClose: () => void;
  /** Called with the verified user (token already stored). */
  onVerified: (user: VerifiedUser) => void;
  content: LoginContent;
  /** Used for the OTP-entered analytics event. */
  quoteUuid?: string;
}

/** Asks a returning visitor to verify their number before the Quotes page loads their quotes. */
export function VerifyPhoneModal({ open, onClose, onVerified, content, quoteUuid = "" }: VerifyPhoneModalProps) {
  const flow = useReviewConfirmFlow({
    open,
    isMobileVerify: true,
    enableMixpanelTracking: true,
    quoteUuid,
    onBack: onClose,
    handleSubmit: onVerified,
  });

  const [canResend, setCanResend] = useState(false);
  useEffect(() => {
    setCanResend(false);
    if (!flow.otpSentAt) return;
    const id = window.setTimeout(() => setCanResend(true), Math.max(0, flow.otpSentAt + RESEND_AFTER_MS - Date.now()));
    return () => window.clearTimeout(id);
  }, [flow.otpSentAt]);

  return (
    <PhoneOtpModal
      open={open}
      onClose={onClose}
      content={content}
      flow={{
        step: flow.step === "otp" ? "otp" : "phone",
        phone: String(flow.contact ?? ""),
        setPhone: flow.setContact,
        phoneLocked: flow.contactLocked,
        phoneReady: flow.contactValid,
        phoneError: flow.contactError,
        sendOtp: flow.sendCode,
        otp: flow.otp,
        setOtp: flow.setOtpValue,
        otpError: flow.verifyError,
        verifyOtp: flow.verifyCode,
        editNumber: flow.goBack,
        canResend,
        resendOtp: flow.sendCode,
        loading: flow.loading,
      }}
    />
  );
}
