import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { Form } from "react-bootstrap";

import FormCard from "@/component/v3/FormElements/FormCard";
import FormHeader from "@/component/v3/FormElements/FormHeader";
import FormBody from "@/component/v3/FormElements/FormBody";
import FormFooter from "@/component/v3/FormElements/FormFooter";
import BackButton from "@/component/v3/FormElements/BackButton";
import SectionHeading from "@/component/v3/SectionHeader";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import ButtonItem from "@/component/v3/Button";
import EmailVerifyLoader from "@/component/v3/EmailVerifyLoader";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

import style from "./style.module.css";
import {
  sendOTPToVerifyMail,
  verifyOTPWithMail,
} from "@/services/emailVerfily";
import { toast } from "react-toastify";

export default function EmailVerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");

  const [user, setUser] = useState({});
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpUUID, setOtpUUID] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOTPActive, setOTPActive] = useState(true);
  const [isLoadingActive, setLoadingActive] = useState(true);

  useEffect(() => {
    if (searchParams.get("email")) {
      setEmail(searchParams.get("email"));
    }
  }, [searchParams.get("email")]);

  const handleOTPToggle = async () => {
    setOTPActive(!isOTPActive);
  };

  const handleSendOTP = async () => {
    if (!email) {
      toast.error("Email fielded is required!");
      return;
    }
    setLoading(true);
    const res = await sendOTPToVerifyMail({
      id: userId,
      body: { email },
    });
    if (res?.message == "otp sent!") {
      setOTPActive(!isOTPActive);
      setLoading(false);
      setOtpUUID(res.otp_uuid);
    } else {
      // toast.error("OTP Fielded is required!");
      setLoading(false);
    }
  };

  const handleSecureAccountToggle = async () => {
    if (!otp) {
      toast.error("OTP fielded is required!");
      return;
    }
    setLoading(true);
    const res = await verifyOTPWithMail({
      id: userId,
      body: { email, otp, otp_uuid: otpUUID },
    });
    if (res?.id) {
      setUser(res);
      setLoadingActive(!isLoadingActive);
      setLoading(false);
    } else {
      toast.error("OTP is incorrect!");
      setLoading(false);
    }
  };

  return (
    <>
      {!isLoadingActive ? (
        <EmailVerifyLoader name={user?.name} />
      ) : (
        <FormCard customClass={style.emailVerifyForm}>
          {!isOTPActive ? (
            <>
              <BackButton
                icon={<ArrowLeft />}
                closeButton={true}
                onClick={handleOTPToggle}
              />
            </>
          ) : null}

          <FormHeader>
            <SectionHeading
              heading={`Verify your mail <span>Keep your Account Secure</span>`}
              size="medium"
            />
          </FormHeader>

          {isOTPActive ? (
            <>
              <FormBody>
                <Form id="userOTPForm">
                  <div className={style.emailVerifyText}>
                    <p>
                      Your email address is registered, but not verified. Secure
                      your account by sending an OTP.
                    </p>
                  </div>
                  <FloatInput
                    name="email"
                    label="Email Address"
                    type="text"
                    value={email}
                    required={true}
                    onChange={(event) => setEmail(event?.target?.value)}
                    customClass="mb-4"
                  />
                  <ButtonItem
                    title="Send OTP"
                    variante="secondary"
                    size="medium"
                    onClick={handleSendOTP}
                    className="w-100"
                    loading={loading}
                  />
                </Form>
              </FormBody>
              <FormFooter
                text="Secure Account"
                width="full"
                customClass={style.emailVerifyFrmFtr}
              />
            </>
          ) : (
            <>
              <FormBody>
                <Form id="userEmailVerifyForm">
                  <div className={style.emailVerifyText}>
                    <p>
                      An OTP was sent to{" "} <b>{email}</b>.
                    </p>
                  </div>
                  <FloatInput
                    name="otp"
                    label="OTP"
                    type="number"
                    value={otp}
                    required={true}
                    onChange={(event) => setOtp(event?.target?.value)}
                    customClass="mb-4"
                  />
                  <ButtonItem
                    title="Secure Account"
                    variante="secondary"
                    size="medium"
                    onClick={handleSecureAccountToggle}
                    loading={loading}
                    className="w-100"
                  />
                </Form>
              </FormBody>
              <FormFooter
                text="Send OTP"
                width="full"
                customClass={style.emailVerifyFrmFtr}
              />
            </>
          )}
        </FormCard>
      )}
    </>
  );
}
