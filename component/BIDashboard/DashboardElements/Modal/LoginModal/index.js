import React, { useContext, useState } from "react";
import Link from "next/link";

import { Row, Col, Form, FloatingLabel, Button, Modal } from "react-bootstrap";

import loginLayoutStyle from "@/assets/css/loginLayout.module.css";
import style from "./style.module.css";
import form from "@/assets/css/form.module.css";

import SubscribeArrow from "@/component/Icons/SubscribeArrow";
import commonModal from "@/assets/css/commonModal.module.css";
import StateContext from "@/StateContext";
import { useRouter } from "next/router";
import { adminLogin, storeTokens } from "@/services/clientService";
import { loginClient, otpVerify } from "@/services/dashboardService";
import { toast } from "react-toastify";
import LinkItem from "@/component/BIDashboard/DashboardElements/LinkItem";
import { useSearchParams } from "next/navigation";

export default function LoginModal(props) {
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
    showLoginModal,
    setShowLoginModal,
    otpUuid,
    setOtpUuid,
  } = useContext(StateContext);
  const searchParam = useSearchParams();
  const isAdmin = searchParam.get("isAdmin");

  const [otp, setOtp] = useState(null);
  const [wrongOtp, setWrongOtp] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [loginForm, setloginForm] = useState(true);
  const [loading, setLoading] = useState(false);
  const [MobileNumber, setMobileNumber] = useState("");
  const [Password, setPassword] = useState("");
  const [isLinkDisabled, setIsLinkDisabled] = useState(false);

  const router = useRouter();
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    setMobileNumber(event.target.value);
    setEmailSent(event.target.value);
  };

  const handleClose = () => {
    setShowLoginModal(false);
  };

  async function postData(event) {
    event.preventDefault();
    let _errors = {};
    let isError = false;

    if (!MobileNumber) {
      _errors.mobileNumber = "Mobile Number is required";
      isError = true;
    }
    setErrors(_errors);
    if (Object.keys(_errors).length > 0) {
      return;
    }
    let body = {
      mobile: MobileNumber,
    };
    setLoading(true);
    let data = await loginClient(body);
    setOtp("");
    if (data.status == 201 || data.status == 200) {
      data = await data.json();
      setOtpUuid(data.otp_uuid);
      setloginForm(false);
      setLoading(false);
    } else {
      toast.error(data.message);
      setLoading(false);
    }
  }

  const handleOtpToggle = (event) => {
    event.preventDefault();
    verifyOtp();
  };

  function handleChangeOtp(event) {
    const { value } = event.target;
    setOtp(value);
    setWrongOtp(false);
    setOtpError("");
  }

  async function verifyOtp() {
    let body = {
      mobile: emailSent,
      otp: parseInt(otp),
      productId: null,
      otp_uuid: otpUuid,
    };

    let data = await otpVerify(body);
    data = await data.json();

    if (data.user) {
      // Use the storeTokens function to properly handle both access and refresh tokens
      storeTokens(data.access_token, data.refresh_token);
      setUserDashboardLogin(true);
      setWrongOtp(false);
      setOtpActive(!isOtpActive);
      setClientToken(data.token);
      setCurrentClientId(data.user.id);
      setCurrentClientDetails({
        ...data.user,
      });
      setCurrentClient({ ...data.user });
      setShowLoginModal(false);
    } else {
      setWrongOtp(true);
      setOtpError(data.message || data.error || "Incorrect OTP");
    }
  }

  async function handleLogin() {
    let body = {
      email: MobileNumber,
      password: Password,
    };

    let data = await adminLogin(body);
    data = await data.json();
    data = data.token;

    if (data.user) {
      // Use the storeTokens function to properly handle both access and refresh tokens
      storeTokens(data.access_token, data.refresh_token);
      setUserDashboardLogin(true);
      setWrongOtp(false);
      setOtpActive(!isOtpActive);
      setClientToken(data.token);
      setCurrentClientId(data.user.id);
      setCurrentClientDetails({
        ...data.user,
      });
      setCurrentClient({ ...data.user });
      setShowLoginModal(false);
    } else {
      setWrongOtp(true);
    }
  }

  async function resendOtp() {
    let body = {
      mobile: emailSent,
    };
    let data = await loginClient(body);

    if (data.status == 201 || data.status == 200) {
      data = await data.json();
      setOtpUuid(data.otp_uuid);
      setShowLoginModal(false);
    } else {
      toast.error(data.message);
    }
  }

  return (
    <>
      <Modal
        show={showLoginModal}
        size="md"
        onHide={handleClose}
        centered
        backdrop="static"
        keyboard={false}
        className={commonModal.commonMdlOuter}
      >
        <Modal.Body className={commonModal.commonMdlBody}>
          {loginForm ? (
            <div
              style={{
                padding: 0,
              }}
            >
              <div
                className={`${style.loginRightInner}`}
                style={{
                  boxShadow: "none",
                }}
              >
                <p>
                  {isAdmin
                    ? "To sign in, please enter your Email Address"
                    : "To sign in, please enter your Mobile Number"}
                </p>
                <div
                  className={`${loginLayoutStyle.loginForm} ${form.commonForm}`}
                >
                  {isAdmin ? (
                    <Form onSubmit={handleLogin}>
                      <Form.Group className="floatFormGroup mb-4">
                        <FloatingLabel
                          controlId="workEmail"
                          label="Email Address"
                        >
                          <Form.Control
                            className={`${form.formInput} ${
                              errors?.mobileNumber ? "is-invalid" : ""
                            }`}
                            onChange={handleChange}
                            value={MobileNumber}
                            type="text"
                            name="email"
                            placeholder="&nbsp;"
                          />
                          {errors?.mobileNumber && (
                            <span className="small text-danger">
                              * {errors?.mobileNumber}
                            </span>
                          )}
                        </FloatingLabel>
                      </Form.Group>
                      <Form.Group className="floatFormGroup mb-4">
                        <FloatingLabel controlId="workEmail" label="Password">
                          <Form.Control
                            className={`${form.formInput} ${
                              errors?.password ? "is-invalid" : ""
                            }`}
                            onChange={(event) =>
                              setPassword(event.target.value)
                            }
                            value={Password}
                            type="password"
                            name="password"
                            placeholder="&nbsp;"
                          />
                          {errors?.mobileNumber && (
                            <span className="small text-danger">
                              * {errors?.mobileNumber}
                            </span>
                          )}
                        </FloatingLabel>
                      </Form.Group>
                    </Form>
                  ) : (
                    <Form onSubmit={postData}>
                      <Form.Group className="floatFormGroup mb-4">
                        <FloatingLabel
                          controlId="workEmail"
                          label="Mobile Number"
                        >
                          <Form.Control
                            className={`${form.formInput} ${
                              errors?.mobileNumber ? "is-invalid" : ""
                            }`}
                            onChange={handleChange}
                            value={MobileNumber}
                            type="text"
                            name="mobile"
                            placeholder="&nbsp;"
                          />
                          {errors?.mobileNumber && (
                            <span className="small text-danger">
                              * {errors?.mobileNumber}
                            </span>
                          )}
                        </FloatingLabel>
                      </Form.Group>
                    </Form>
                  )}
                  <p className={`${style.discription}`}>
                    Use your phone number and sign in using OTP to take control
                    of your business now.
                  </p>
                  <div className={`${loginLayoutStyle.loginButton}`}>
                    <Button
                      variant="primary"
                      className={`btnCommon yellowBtn ${form.formBtn}`}
                      type="submit"
                      disabled={loading}
                      onClick={isAdmin ? handleLogin : postData}
                    >
                      <span className="me-2">Sign In with OTP</span>
                      <SubscribeArrow
                        iconColor="black stroke"
                        width="21"
                        height="16"
                      />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: 0,
              }}
            >
              <div
                className={`${style.loginRightInner}`}
                style={{
                  boxShadow: "none",
                }}
              >
                <p>{"To sign in, please enter your Mobile Number"}</p>
                <div
                  className={`${loginLayoutStyle.loginForm} ${form.commonForm}`}
                >
                  <Form onSubmit={handleOtpToggle}>
                    <Form.Group className="floatFormGroup mb-4">
                      <FloatingLabel controlId="otp" label="Enter OTP">
                        <Form.Control
                          className={`${form.formInput} ${
                            wrongOtp ? "is-invalid" : ""
                          }`}
                          onChange={handleChangeOtp}
                          type="text"
                          value={otp}
                          placeholder="&nbsp;"
                        />
                        {wrongOtp ? (
                          <Form.Control.Feedback type="invalid">
                            {otpError || "Incorrect OTP"}
                          </Form.Control.Feedback>
                        ) : null}
                      </FloatingLabel>
                    </Form.Group>
                  </Form>
                  <p className={`${style.discription}`}>
                    We have sent a 6 Digit OTP to your registered phone number.
                    Copy the OTP here, take control of your business now.
                  </p>
                  <div
                    className={`mt-3 mb-3 ${loginLayoutStyle.loginInfoText}`}
                  >
                    <p>
                      Didn't receive the OTP yet? &nbsp;
                      {isLinkDisabled ? (
                        <span>Please wait for {remainingTime} seconds</span>
                      ) : (
                        <Link
                          href=""
                          className={`${loginLayoutStyle.loginInfoLink}`}
                          onClick={resendOtp}
                        >
                          Resend OTP
                        </Link>
                      )}
                    </p>
                  </div>
                  <div className={`${loginLayoutStyle.loginButton}`}>
                    <Row className="align-items-center g-2 g-sm-4">
                      <Col xs md={6}>
                        <Button
                          variant="primary"
                          className={`btnCommon yellowBtn ${form.formBtn}`}
                          type="submit"
                          onClick={handleOtpToggle}
                        >
                          <span className="me-2">Confirm OTP</span>
                          <SubscribeArrow
                            iconColor="black stroke"
                            width="21"
                            height="16"
                          />
                        </Button>
                      </Col>
                      <Col xs="auto" md={6}>
                        <LinkItem
                          title="Edit Mobile Number"
                          href="#"
                          onClick={() => setloginForm(true)}
                          center="true"
                        />
                      </Col>
                    </Row>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </>
  );
}
