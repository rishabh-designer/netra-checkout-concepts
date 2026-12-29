import { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import StateContext from "@/StateContext";

import { sendOTPToMail, verifyMailOTP } from "@/services/emailVerfily";
import {
  getAuthTokensFromPayload,
  otpVerify,
  sendOtp,
  storeTokens,
  waitForReadableToken,
} from "@/services/clientService";
import { loginClient } from "@/services/dashboardService";
import {
  getSessionStorage,
  phoneNumberPattern,
  SessionItem,
  validateEmail,
} from "@/utils";
import { trackOtpEntered } from "@/utils/analytics/mixpanel";

const validationError = (name, value) => {
  let error = "";

  if (name === "phoneNumber") {
    if (!value) {
      error = "Phone Number is required";
    } else if (value.length < 10 || value.length > 10) {
      error = "Phone Number should be 10 digits";
    } else if (phoneNumberPattern.test(value)) {
      error = "Phone Number should be starting with 5, 6, 7, 8 or 9";
    }
  }

  if (name === "emailAddress") {
    if (!value.trim()) {
      error = "Email is required";
    } else if (!validateEmail(value)) {
      error = "Please enter valid email";
    }
  }

  if (name === "otp") {
    if (!value) {
      error = "OTP is required";
    } else if (value.length !== 6) {
      error = "OTP should be 6 digits";
    }
  }

  return error;
};

/**
 * OTP check (mobile or email) before showing quotes. Shared by the classic
 * ReviewConfirmForm and the BimaNetra quotes popup. Restarts on the contact
 * step each time `open` becomes true.
 */
export default function useReviewConfirmFlow({
  open = true,
  isMobileVerify,
  isLoginUser = false,
  enableMixpanelTracking = false,
  quoteUuid = "",
  onBack,
  handleSubmit,
}) {
  const { currentClient, setCurrentClient } = useContext(StateContext);
  const initialContact = () =>
    isMobileVerify ? currentClient?.mobile : currentClient?.email;

  const [contact, setContactValue] = useState(initialContact);
  const [otp, setOtp] = useState("");
  const [otpUuid, setOtpUuid] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOTPActive, setOTPActive] = useState(true);
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState({ phoneNumber: true });
  // Error from verify when it signs no one in (the classic form shows a toast instead).
  const [verifyError, setVerifyError] = useState("");
  // When the last code was sent, so the popup can enable Resend after 5 minutes.
  const [otpSentAt, setOtpSentAt] = useState(0);

  useEffect(() => {
    if (!open) return;
    setContactValue(initialContact());
    setOtp("");
    setOtpUuid("");
    setLoading(false);
    setOTPActive(true);
    setErrors({});
    setIsValid({ phoneNumber: true });
    setVerifyError("");
    setOtpSentAt(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const contactField = isMobileVerify ? "phoneNumber" : "emailAddress";

  const goBack = () => {
    if (!isOTPActive) setOTPActive(!isOTPActive);
    else onBack?.();
  };

  const setContact = (value) => {
    if (isMobileVerify && value > 9999999999) return;

    const error = validationError(contactField, value);
    setIsValid({ ...isValid, [contactField]: !error });
    setErrors({ ...errors, [contactField]: false });
    setContactValue(value);
  };

  const setOtpValue = (value) => {
    if (value <= 999999) {
      const error = validationError("otp", value);
      setIsValid({ ...isValid, otp: !error });
      setErrors({ ...errors, otp: false });
      setVerifyError("");
      setOtp(value);
    }
  };

  const sendCode = async () => {
    if (!contact) {
      toast.error(
        `${isMobileVerify ? "Mobile number" : "Email"} is required!`,
        {
          position: "top-center",
          hideProgressBar: true,
        }
      );
      return;
    }
    setLoading(true);
    let res;

    if (isMobileVerify) {
      const error = validationError("phoneNumber", contact);
      if (error) {
        setErrors({ ...errors, phoneNumber: error });
        setIsValid({ ...isValid, phoneNumber: !error });
        setLoading(false);
        return;
      }

      if (isLoginUser) {
        res = await loginClient({
          mobile: contact,
        });
        res = await res.json();
      } else {
        res = await sendOtp({
          mobile: contact,
          user_uuid: getSessionStorage(SessionItem.USER_UUID),
        });
      }
    } else if (currentClient?.id) {
      res = await sendOTPToMail({
        id: currentClient?.id,
        body: { email: contact },
      });
    }

    if (res?.otp_uuid) {
      if (res.message) {
        toast.success(res.message);
      }
      // Mixpanel: OTP events stay off here because this form is also used by
      // dashboard Sign Quote. Enable once tracking placement is confirmed.
      // trackOtpSendClicked({ mobile: contact, otpSentAt: new Date().toISOString() });
      setOtpUuid(res.otp_uuid);
      setOTPActive(false);
      setOtpSentAt(Date.now());
      setLoading(false);
    } else {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    if (!otp) {
      toast.error("OTP is required!", {
        position: "top-center",
        hideProgressBar: true,
      });
      return;
    }
    setLoading(true);

    let res;
    if (isMobileVerify) {
      let body = {
        mobile: contact,
        otp: otp,
        leadId: getSessionStorage(SessionItem.LEAD_ID),
        otp_uuid: otpUuid,
      };
      let data = await otpVerify(body);
      res = await data.json();

      if (enableMixpanelTracking) {
        trackOtpEntered({
          mobile: contact,
          quoteUuid,
          otpUuid,
          otp,
          otpEnteredAt: new Date().toISOString(),
        });
      }

      if (res.user) {
        const { accessToken, refreshToken } = getAuthTokensFromPayload(res);
        storeTokens(accessToken, refreshToken);
        await waitForReadableToken(accessToken);
        setLoading(false);
        handleSubmit({
          ...res.user,
          authToken: accessToken,
          isMobileVerified: true,
        });
        return;
      } else {
        setVerifyError(res?.message || "The OTP entered is incorrect");
        setLoading(false);
        return;
      }
    } else {
      res = await verifyMailOTP({
        id: currentClient.id,
        body: {
          email: contact,
          otp,
          otp_uuid: otpUuid,
        },
      });
      if (res?.id) {
        setLoading(false);
        setCurrentClient((oldValue) => ({
          ...oldValue,
          email: contact,
          isEmailVerified: true,
        }));
        handleSubmit({
          isEmailVerified: true,
        });
      } else {
        setVerifyError(res?.message || "The OTP entered is incorrect");
        setLoading(false);
      }
    }
  };

  return {
    step: isOTPActive ? "contact" : "otp",
    contact,
    setContact,
    /** Already verified on the account, so it can't be edited. */
    contactLocked: isMobileVerify ? !!currentClient?.isMobileVerified : false,
    contactError: errors[contactField] || "",
    contactValid: !validationError(contactField, String(contact ?? "")),
    isValid,
    errors,
    loading,
    sendCode,
    otp,
    setOtpValue,
    verifyCode,
    verifyError,
    otpSentAt,
    goBack,
  };
}
