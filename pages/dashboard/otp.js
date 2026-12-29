import React, { useState, useEffect, useContext } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import StateContext from "../../StateContext";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { loginClient, otpVerify } from "@/services/dashboardService";
import { useSearchParams } from "next/navigation";

import { Form } from "react-bootstrap";

import DashboardLoginCard from "@/component/v4/BIDashboard/DashboardLogin";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import ButtonItem from "@/component/v3/Button";
import DashboardContext from "@/ContextAPI/DashboardContext";
import {
  trackDashboardOtpPageVisited,
  trackDashboardOtpSubmitted,
  trackDashboardOtpVerificationFailed,
  trackDashboardOtpVerified,
} from "@/utils/analytics/mixpanel";

import ArrowRight from "@/component/v3/Icons/ArrowRight";
import {
  getAuthTokensFromPayload,
  storeTokens,
  userDetails,
  waitForReadableToken,
} from "@/services/clientService";

export default function OTP() {
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState(null);
  const router = useRouter();
  const {
    emailSent,
    setEmailSent,
    setCurrentClientId,
    setClientToken,
    clientToken,
    currentClientDetails,
    setCurrentClient,
    setCurrentClientDetails,
    setOtpActive,
    isOtpActive,
    setUserDashboardLogin,
    otpUuid,
    setOtpUuid,
  } = useContext(StateContext);
  const { fetchUserPolicy } = useContext(DashboardContext);
  const [wrongOtp, setWrongOtp] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [isLinkDisabled, setIsLinkDisabled] = useState(false);
  const [remainingTime, setRemainingTime] = useState(0);

  const searchParam = useSearchParams();
  const loginWithEmail = searchParam.get("email") || "";
  const nextParam = searchParam.get("next") || "";

  const safeNext =
    nextParam && nextParam.startsWith("/dashboard") ? nextParam : "";

  useEffect(() => {
    setIsLinkDisabled(true);
    setRemainingTime(30); // 30 seconds in seconds
    trackDashboardOtpPageVisited({
      mobile: loginWithEmail == "true" ? "" : emailSent,
      otp_uuid: otpUuid,
    });

    setTimeout(() => {
      setIsLinkDisabled(false);
      setRemainingTime(0);
    }, 30000); // 30 seconds in milliseconds
    if (!emailSent || clientToken) {
      router.push("/dashboard/login");
    }
  }, []);

  useEffect(() => {
    let intervalId;
    if (isLinkDisabled) {
      intervalId = setInterval(() => {
        setRemainingTime((prevTime) => {
          if (prevTime > 1) {
            return prevTime - 1;
          } else {
            clearInterval(intervalId);
            setIsLinkDisabled(false);
            return 0;
          }
        });
      }, 1000);
    }
    return () => clearInterval(intervalId);
  }, [isLinkDisabled]);

  const handleOtpToggle = (event) => {
    event.preventDefault();
    if (otp) verifyOtp();
    else {
      setOtpError("* Please enter OTP");
      setWrongOtp(true);
    }
  };

  function handleChangeOtp(event) {
    const { value } = event.target;
    if (/^\d{0,6}$/.test(value)) {
      setOtp(value);
    }
  }

  async function verifyOtp() {
    setWrongOtp(false);
    setOtpError("");

    let body =
      loginWithEmail == "true"
        ? {
          email: emailSent,
          otp: otp,
          productId: null,
          otp_uuid: otpUuid,
        }
        : {
          mobile: emailSent,
          otp: otp,
          productId: null,
          otp_uuid: otpUuid,
        };
    setLoading(true);
    trackDashboardOtpSubmitted({
      otp_uuid: otpUuid,
      otp,
    });
    let res = await otpVerify(body);
    setLoading(false);
    let data = await res.json();
    if (res.status == 202) {
      if (data.user) {
        trackDashboardOtpVerified({ user_id: data.user.id });
        const { accessToken, refreshToken } = getAuthTokensFromPayload(data);

        if (!accessToken) {
          setOtpError("Unable to start your session. Please request a new OTP.");
          setWrongOtp(true);
          return;
        }

        storeTokens(accessToken, refreshToken);
        await waitForReadableToken(accessToken);
        let dashboardUser = data.user;
        try {
          const hydratedUser = await userDetails();
          if (hydratedUser?.id) {
            dashboardUser = hydratedUser;
          }
        } catch {
          // Continue with the OTP response if dashboard hydration fails.
        }
        setUserDashboardLogin(true);
        setWrongOtp(false);
        setOtpActive(!isOtpActive);
        setClientToken(accessToken);
        setCurrentClientId(dashboardUser.id);
        setCurrentClientDetails({
          ...dashboardUser,
        });
        setCurrentClient({ ...dashboardUser });
        await router.replace(safeNext || "/dashboard/");
        Promise.resolve()
          .then(() => fetchUserPolicy(dashboardUser.id, "0", { force: true }))
          .catch(() => {
            // Login should continue even if policy prefetch fails.
          });
        return;
      }
    }
    setLoading(false);
    trackDashboardOtpVerificationFailed(data);
    setOtpError(data.message);
    setWrongOtp(true);
    if (data.message?.includes("expired")) setIsLinkDisabled(true);
  }

  async function resendOtp() {
    setIsLinkDisabled(true);
    setRemainingTime(30); // 30 seconds in seconds
    let body = loginWithEmail == "true"
      ? {
        email: emailSent,
        isResend: true,
      }
      : {
        mobile: emailSent,
        isResend: true,
      };
    let data = await loginClient(body);
    if (data.status == 200 || data.status == 201) {
      data = await data.json();
      setOtpUuid(data.otp_uuid);
      toast.success(data.message);
    } else {
      toast.error(data.message);
    }
  }

  return (
    <>
      <Head>
        <title>OTP | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <DashboardLoginCard
        loginText={`Verify Your ${loginWithEmail == "true" ? "Email Address" : "Mobile Number"
          }`}
        description={"OTP sent to " + emailSent}
      >
        <Form onSubmit={handleOtpToggle}>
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
          <div className="text-center mt-3">
            <p className="font16-m m-0">
              Didn't receive the OTP yet? &nbsp;
              {isLinkDisabled ? (
                <>
                  Please wait for{" "}
                  <span className="text-blue">{remainingTime} seconds</span>
                </>
              ) : (
                <span
                  className="font16-b d-inline-block text-blue"
                  onClick={resendOtp}
                  style={{ cursor: "pointer" }}
                >
                  Resend OTP
                </span>
              )}
            </p>
          </div>
          <div className="d-flex justify-content-center mt-lg-4">
            <ButtonItem
              title="Verify & Log In"
              variante="secondary"
              size="medium"
              rightIcon={<ArrowRight />}
              disabled={loading || otp?.length != 6}
              loading={loading}
              onClick={handleOtpToggle}
            />
          </div>
          <div className="text-center my-3">
            <span
              className="font14-b d-inline-block text-blue"
              onClick={() => {
                router.push(
                  `/dashboard/login?type=${loginWithEmail == "true" ? "email" : "mobile"}`
                );
              }}
              style={{ cursor: "pointer" }}
            >
              {"Edit " +
                (loginWithEmail == "true" ? "Email ID" : "Mobile Number")}
            </span>
          </div>
        </Form>
      </DashboardLoginCard>
    </>
  );
}
