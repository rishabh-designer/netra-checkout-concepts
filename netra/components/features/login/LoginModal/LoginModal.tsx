"use client";

import useLoginFlow from "@/component/v4/Modal/LoginModal/useLoginFlow";
import type { LoginContent } from "@netra/types/productPage";
import { PhoneOtpModal } from "../PhoneOtpModal";

export interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  content: LoginContent;
}

/** Navbar login popup; signing in opens the dashboard. */
export function LoginModal({ open, onClose, content }: LoginModalProps) {
  const flow = useLoginFlow({ open, onClose });
  return (
    <PhoneOtpModal
      open={open}
      onClose={onClose}
      content={content}
      flow={{
        step: flow.step === "otp" ? "otp" : "phone",
        phone: flow.value,
        setPhone: flow.setValue,
        phoneReady: flow.isValid,
        phoneError: flow.errors.mobileNumber,
        sendOtp: flow.sendOtp,
        otp: flow.otp,
        setOtp: flow.setOtpValue,
        otpError: flow.wrongOtp ? flow.otpError : "",
        verifyOtp: flow.submitOtp,
        editNumber: flow.editNumber,
        canResend: !flow.isLinkDisabled,
        resendIn: flow.remainingTime,
        resendOtp: flow.resendOtp,
        loading: flow.loading,
      }}
    />
  );
}
