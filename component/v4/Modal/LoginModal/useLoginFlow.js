import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";

import StateContext from "@/StateContext";
import DashboardContext from "@/ContextAPI/DashboardContext";
import { loginClient, otpVerify } from "@/services/dashboardService";
import { storeTokens } from "@/services/clientService";
import {
  trackDashboardLogin,
  trackDashboardLoginPageVisited,
  trackDashboardOtpPageVisited,
  trackDashboardOtpSubmitted,
  trackDashboardOtpVerificationFailed,
  trackDashboardOtpVerified,
} from "@/utils/analytics/mixpanel";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESEND_SECONDS = 30;

/**
 * Login popup logic (mobile/email -> OTP -> dashboard), shared by the site's
 * LoginModal and BimaNetra's.
 *
 * @param {{ open: boolean, onClose: () => void }} options
 */
export default function useLoginFlow({ open, onClose }) {
  const {
    emailSent,
    setEmailSent,
    setClientToken,
    otpUuid,
    setOtpUuid,
    setCurrentClientId,
    setCurrentClientDetails,
    setCurrentClient,
    setOtpActive,
    isOtpActive,
    setUserDashboardLogin,
  } = useContext(StateContext);
  const { fetchUserPolicy } = useContext(DashboardContext) || {};
  const router = useRouter();

  const [step, setStep] = useState("login"); // "login" | "otp"
  const [loginWithEmail, setLoginWithEmail] = useState(false);
  const [mobileNumber, setMobileNumber] = useState("");
  /** @type {[Record<string, string>, (v: Record<string, string>) => void]} */
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);
  const [loading, setLoading] = useState(false);

  const [otp, setOtp] = useState("");
  const [wrongOtp, setWrongOtp] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [isLinkDisabled, setIsLinkDisabled] = useState(false);
  const [remainingTime, setRemainingTime] = useState(0);

  // Reset all state whenever the popup is (re)opened.
  useEffect(() => {
    if (!open) return;
    trackDashboardLoginPageVisited();
    setStep("login");
    setLoginWithEmail(false);
    setMobileNumber("");
    setErrors({});
    setIsValid(false);
    setLoading(false);
    setOtp("");
    setWrongOtp(false);
    setOtpError("");
    setIsLinkDisabled(false);
    setRemainingTime(0);
    setClientToken("");
  }, [open]);

  // Resend-OTP countdown.
  useEffect(() => {
    if (!isLinkDisabled) return;
    const intervalId = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev > 1) return prev - 1;
        clearInterval(intervalId);
        setIsLinkDisabled(false);
        return 0;
      });
    }, 1000);
    return () => clearInterval(intervalId);
  }, [isLinkDisabled]);

  const setValue = (raw) => {
    let value = raw;
    if (!loginWithEmail) {
      value = value.replace(/[^\d]/g, "");
      if (value.length > 10) value = value.slice(0, 10);
    }
    setMobileNumber(value);
    setEmailSent(value);
    if (errors.mobileNumber) setErrors({});
    setIsValid(loginWithEmail ? EMAIL_REGEX.test(value) : value.length === 10);
  };

  async function sendOtp(event) {
    event?.preventDefault();
    const _errors = {};
    if (loginWithEmail) {
      if (!mobileNumber) _errors.mobileNumber = "This field is required";
      else if (!EMAIL_REGEX.test(mobileNumber))
        _errors.mobileNumber = "Please enter a valid email address";
    } else {
      if (!mobileNumber) _errors.mobileNumber = "This field is required";
      else if (mobileNumber.length !== 10)
        _errors.mobileNumber = "Please enter a valid 10-digit number";
    }

    setErrors(_errors);
    if (Object.keys(_errors).length > 0) return;

    const body = loginWithEmail
      ? { email: mobileNumber }
      : { mobile: mobileNumber };

    setLoading(true);
    trackDashboardLogin({
      mobile: body.mobile,
      email: body.email,
    });
    let data = await loginClient(body);
    if (data.status === 200 || data.status === 201) {
      data = await data.json();
      toast.success(data.message);
      setOtpUuid(data.otp_uuid);
      setOtp("");
      setWrongOtp(false);
      setOtpError("");
      setStep("otp");
      trackDashboardOtpPageVisited({
        mobile: loginWithEmail ? "" : mobileNumber,
        otp_uuid: data.otp_uuid,
      });
      setIsLinkDisabled(true);
      setRemainingTime(RESEND_SECONDS);
      setLoading(false);
    } else {
      toast.error(data.message);
      setLoading(false);
    }
  }

  function setOtpValue(value) {
    if (/^\d{0,6}$/.test(value)) {
      setOtp(value);
      if (wrongOtp) {
        setWrongOtp(false);
        setOtpError("");
      }
    }
  }

  const submitOtp = (event) => {
    event?.preventDefault();
    if (otp && otp.length === 6) {
      verifyOtp();
    } else {
      setOtpError("* Please enter OTP");
      setWrongOtp(true);
    }
  };

  async function verifyOtp() {
    setWrongOtp(false);
    setOtpError("");

    const body = loginWithEmail
      ? { email: emailSent, otp, productId: null, otp_uuid: otpUuid }
      : { mobile: emailSent, otp, productId: null, otp_uuid: otpUuid };

    setLoading(true);
    trackDashboardOtpSubmitted({
      otp_uuid: otpUuid,
      otp,
    });
    const res = await otpVerify(body);
    setLoading(false);
    const data = await res.json();

    if (res.status === 202 && data.user) {
      trackDashboardOtpVerified({ user_id: data.user.id });
      storeTokens(data.access_token, data.refresh_token);
      setUserDashboardLogin(true);
      setWrongOtp(false);
      setOtpActive(!isOtpActive);
      setClientToken(data.token);
      setCurrentClientId(data.user.id);
      setCurrentClientDetails({ ...data.user });
      setCurrentClient({ ...data.user });
      onClose();
      router.push("/dashboard/");
      Promise.resolve()
        .then(() => fetchUserPolicy?.(data.user.id, "0", { force: true }))
        .catch(() => {
          // Login should continue even if policy prefetch fails.
        });
      return;
    }

    trackDashboardOtpVerificationFailed(data);
    setOtpError(data.message || "Incorrect OTP");
    setWrongOtp(true);
    if (data.message?.includes("expired")) setIsLinkDisabled(true);
  }

  async function resendOtp() {
    setIsLinkDisabled(true);
    setRemainingTime(RESEND_SECONDS);
    const body = loginWithEmail
      ? { email: emailSent, isResend: true }
      : { mobile: emailSent, isResend: true };
    let data = await loginClient(body);
    if (data.status === 200 || data.status === 201) {
      data = await data.json();
      setOtpUuid(data.otp_uuid);
      toast.success(data.message);
    } else {
      toast.error(data.message);
    }
  }

  const editNumber = () => {
    setStep("login");
    setOtp("");
    setWrongOtp(false);
    setOtpError("");
  };

  const toggleEmail = () => {
    setErrors({});
    setMobileNumber("");
    setIsValid(false);
    setLoginWithEmail(!loginWithEmail);
  };

  return {
    step,
    loginWithEmail,
    toggleEmail,
    value: mobileNumber,
    setValue,
    sentTo: emailSent,
    errors,
    isValid,
    loading,
    sendOtp,
    otp,
    setOtpValue,
    submitOtp,
    wrongOtp,
    otpError,
    isLinkDisabled,
    remainingTime,
    resendOtp,
    editNumber,
  };
}
