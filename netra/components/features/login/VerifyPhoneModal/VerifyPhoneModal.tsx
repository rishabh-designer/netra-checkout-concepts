"use client";

import useReviewConfirmFlow from "@/component/v3/PaymentElements/ReviewConfirmForm/useReviewConfirmFlow";
import type { LoginContent } from "@netra/types/productPage";
import { PhoneOtpModal, useResendIn } from "../PhoneOtpModal";

type VerifiedUser = Record<string, unknown> & { authToken?: string; isMobileVerified?: boolean };

export interface VerifyPhoneModalProps {
  open: boolean;
  onClose: () => void;
  /** Off: only ‹ leaves it (no ×, Esc or scrim close), as the check before the quotes show. */
  dismissible?: boolean;
  /** Called with the verified user (token already stored). */
  onVerified: (user: VerifiedUser) => void;
  content: LoginContent;
  /** Used for the OTP-entered analytics event. */
  quoteUuid?: string;
}

/** Asks a returning visitor to verify their number before the Quotes page loads their quotes. */
export function VerifyPhoneModal({ open, onClose, dismissible, onVerified, content, quoteUuid = "" }: VerifyPhoneModalProps) {
  const flow = useReviewConfirmFlow({
    open,
    isMobileVerify: true,
    enableMixpanelTracking: true,
    quoteUuid,
    onBack: onClose,
    handleSubmit: onVerified,
  });

  const resendIn = useResendIn(flow.otpSentAt);

  return (
    <PhoneOtpModal
      open={open}
      onClose={onClose}
      dismissible={dismissible}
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
        canResend: !!flow.otpSentAt && !resendIn,
        resendIn,
        resendOtp: flow.sendCode,
        loading: flow.loading,
      }}
    />
  );
}
