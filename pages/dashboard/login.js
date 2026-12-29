import React, { useState, useEffect, useContext } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import StateContext from "../../StateContext";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { loginClient } from "@/services/dashboardService";

import { Form } from "react-bootstrap";

import DashboardLoginCard from "@/component/v4/BIDashboard/DashboardLogin";
import ButtonItem from "@/component/v3/Button";

import ArrowRight from "@/component/v3/Icons/ArrowRight";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import {
  trackDashboardLogin,
  trackDashboardLoginPageVisited,
} from "@/utils/analytics/mixpanel";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [loginWithEmail, setLoginWithEmail] = useState(false);
  const { emailSent, setEmailSent, setClientToken, setOtpUuid } =
    useContext(StateContext);
  const [MobileNumber, setMobileNumber] = useState("");

  const [errors, setErrors] = useState({});
  const router = useRouter();
  const { type } = router.query;
  const next = typeof router.query?.next === "string" ? router.query.next : "";

  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    setClientToken("");
    trackDashboardLoginPageVisited();
  }, []);

  useEffect(() => {
    if (!router.isReady) return;

    if (type === "email") {
      setLoginWithEmail(true);
      if (emailSent) {
        setMobileNumber(emailSent);
        setIsValid(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailSent));
      }
    } else if (type === "mobile") {
      setLoginWithEmail(false);
      if (emailSent) {
        setMobileNumber(emailSent);
        setIsValid(emailSent.length === 10);
      }
    }
  }, [router.isReady, type]);

  const handleChange = (event) => {
    let value = event.target.value;

    if (!loginWithEmail) {
      // Only digits, max 10 digits
      value = value.replace(/[^\d]/g, ""); // remove everything except 0-9
      if (value.length > 10) value = value.slice(0, 10);
    }

    setMobileNumber(value);
    setEmailSent(value);
    // let _errors = {};

    if (errors.mobileNumber) {
      setErrors({}); // clear previous error as user types
    }

    // Update green tick
    if (loginWithEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      setIsValid(emailRegex.test(value));
    } else {
      setIsValid(value.length === 10);
    }

    // if (loginWithEmail) {
    //   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    //   if (!emailRegex.test(value)) {
    //     _errors.mobileNumber = "Please enter a valid email address.";
    //   }
    // } else {
    //   const mobileRegex = /^[0-9]{10}$/;
    //   if (!mobileRegex.test(value) && value.length > 9) {
    //     _errors.mobileNumber = "Please enter a valid 10-digit mobile number.";
    //   }
    // }

    // setErrors(_errors);
  };

  async function postData(event) {
    event.preventDefault();
    let _errors = {};

    if (loginWithEmail) {
      if (!MobileNumber) {
        _errors.mobileNumber = "This field is required";
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(MobileNumber)) {
          _errors.mobileNumber = "Please enter a valid email address";
        }
      }
    } else {
      if (!MobileNumber) {
        _errors.mobileNumber = "This field is required";
      } else if (MobileNumber.length !== 10) {
        _errors.mobileNumber = "Please enter a valid 10-digit number";
      }
    }

    setErrors(_errors);

    if (Object.keys(_errors).length > 0) return;

    // ✅ If valid, submit
    let body = loginWithEmail
      ? { email: MobileNumber }
      : { mobile: MobileNumber };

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
      const query = new URLSearchParams();
      query.set("email", String(loginWithEmail));
      if (next) query.set("next", next);
      router.push(`/dashboard/otp?${query.toString()}`);
    } else {
      toast.error(data.message);
      setLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>Login to BimaKavach | Manage Your Insurance Policies</title>
        <meta name="robots" content="noindex" />
        <meta
          name="description"
          content="Access your BimaKavach dashboard to view policies, request endorsements, track claims, and buy new business insurance plans quickly and securely online today."
        />
        <meta
          name="keywords"
          content="Business Insurance, Commercial Insurance, Engineering Insurance, Liability Insurance, Marine Insurance, Property Insurance, Asset Insurance, Group Health Insurance"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/dashboard/login/"
        />
        <meta
          property="og:url"
          content="https://www.bimakavach.com/dashboard/login/"
        />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Login to BimaKavach | Manage Your Insurance Policies" />
        <meta
          property="og:description"
          content="Access your BimaKavach dashboard to view policies, request endorsements, track claims, and buy new business insurance plans quickly and securely online today."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/dashboard/login/"
        />
        <meta name="twitter:title" content="Login to BimaKavach | Manage Your Insurance Policies" />
        <meta
          name="twitter:description"
          content="Access your BimaKavach dashboard to view policies, request endorsements, track claims, and buy new business insurance plans quickly and securely online today."
        />
        <meta
          name="twitter:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />
      </Head>
      <DashboardLoginCard
        loginText="Login to Bima Kendra"
        description="Enter your account and secure your business"
      >
        <Form onSubmit={postData}>
          <FloatInput
            label={loginWithEmail ? "Your Email Address" : "Your Mobile Number"}
            onChange={handleChange}
            value={MobileNumber}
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
          <div className="d-flex justify-content-center mt-lg-4">
            <ButtonItem
              title="Send OTP"
              variante="secondary"
              size="medium"
              rightIcon={<ArrowRight />}
              // disabled={loading || !isValid}
              loading={loading}
              onClick={postData}
            />
          </div>
          <div className="text-center my-3">
            <span
              className="font14-b d-inline-block text-secondary"
              onClick={() => {
                setErrors({});
                setMobileNumber("");
                setIsValid(false);
                setLoginWithEmail(!loginWithEmail);
              }}
              style={{ cursor: "pointer" }}
            >
              {loginWithEmail
                ? "Use Mobile Number Instead"
                : "Use Email Address Instead"}
            </span>
          </div>
        </Form>
      </DashboardLoginCard>
    </>
  );
}
