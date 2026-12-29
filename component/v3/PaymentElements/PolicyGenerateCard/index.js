import React, { useEffect, useState } from "react";

import {Row, Col, ProgressBar} from "react-bootstrap";

import PaymentTalkExpertCard from "@/component/v3/PaymentElements/PaymentTalkExpertCard";
import PaymentStatusHeading from "@/component/v3/PaymentElements/PaymentStatusHeading";
import PaymentProductCard from "@/component/v3/PaymentElements/PaymentProductCard";
import PaymentSuccessImage from "@/component/v3/PaymentElements/PaymentSuccessImage";

import ButtonItem from "@/component/v3/Button";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";

import style from "./style.module.css";

export default function PolicyGenerateCard({
  customClass,
  nameOfProduct,
  totalDuration = 15000,
  completeImmediately = false,
  policyDownloadClick,
}) {
  const [activeStep, setActiveStep] = useState(0);
  const [showCompletion, setShowCompletion] = useState(false);
  
  const steps = [
    "Verifying Insured Details",
    "Checking Company Details",
    "Reviewing Employee Details",
    "Finalising Coverage Details",
    "Approving Policy",
    "Policy Ready",
  ];
  
  const totalSteps = steps.length;
  
  // Clamp activeStep for progress calculation if completeImmediately is false
  const effectiveActiveStep = completeImmediately
  ? activeStep
    : Math.min(activeStep, totalSteps - 2);
    
  // const progressPercentage = completeImmediately
  // ? 100
  // : Math.max(10, (effectiveActiveStep / (totalSteps - 1)) * 100);
  
  // const minDisplayPercentage = Math.max(10, Math.floor(progressPercentage) - 5);
  // const maxDisplayPercentage = Math.min(100, Math.floor(progressPercentage) + 5);

  const progressPercentage = completeImmediately
  ? 100
  : Math.round(((activeStep + 1) / totalSteps) * 100);


  // Immediate completion effect
  useEffect(() => {
    if (completeImmediately) {
      setActiveStep(totalSteps); // activate all steps

      // Basic mobile detection
      const isMobile = window.innerWidth <= 768;

      const timer = setTimeout(() => {
        setShowCompletion(true);
      }, isMobile ? 1000 : 100); // 2 seconds on mobile, 100ms on others

      return () => clearTimeout(timer);
    }
  }, [completeImmediately, totalSteps]);


  // Step animation effect
  useEffect(() => {
    if (completeImmediately) return;

    const stepDuration = totalDuration / totalSteps;

    if (activeStep < totalSteps - 1) {
      const timer = setTimeout(() => {
        setActiveStep((prev) => Math.min(prev + 1, totalSteps - 1));
      }, stepDuration);

      return () => clearTimeout(timer);
    }
  }, [activeStep, totalDuration, totalSteps, completeImmediately]);

  // Running Progress animation effect
  const [runningPercentage, setRunningPercentage] = useState(0);
  
  useEffect(() => {
    if (completeImmediately) {
      setRunningPercentage(100);
      return;
    }

    const interval = 100; // update every 100ms
    const startTime = Date.now();

    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const percentage = Math.min(100, Math.floor((elapsed / totalDuration) * 100));
      setRunningPercentage(percentage);

      if (percentage >= 100) clearInterval(timer);
    }, interval);

    return () => clearInterval(timer);
  }, [completeImmediately, totalDuration]);
  return (
    <>
      {showCompletion ? (
        <>
          <PaymentStatusHeading
            title="Your Policy Document Is Ready!"
            description={`Your ${nameOfProduct} is now active and your coverage starts immediately.`}
          />
          <ButtonItem
            title="Download Policy"
            variante="orange"
            size="small"
            rightIcon={<DownloadIcon />}
            onClick={policyDownloadClick}
            className="w-auto mt-4"
          />
          <Row className="g-4">
            <Col xl={10}>
              <PaymentTalkExpertCard customClass="mt-5" />
              <PaymentProductCard customClass="mt-4" />
              <PaymentSuccessImage customClass="mt-4 d-lg-none" />
            </Col>
          </Row>
        </>
      ):(
        <>
          <div className={`${style.plcyGnrtCardOuter} ${completeImmediately && style.fadeOutAnimation}`}>
            <PaymentStatusHeading
              title="Your Payment Is Being Processed!"
              description="This might take a few seconds. Please do not close or refresh this page."
            />
            <div className={`mt-4 mt-lg-5 ${style.plcyGnrtCard} ${completeImmediately ? style.successful : null} ${showCompletion ? style.compeleted : null} ${customClass}`}>
              <div className={style.plcyGnrtHdr}>
                <h4>Your Policy Is Being Prepared</h4>
                <ProgressBar
                  className={style.plcyGnrtPgrss}
                  now={runningPercentage}
                />
              </div>
              <div className={style.plcyGnrtBody}>
                <ul>
                  {steps.map((step, index) => {
                    const isActivated = activeStep > index;
                    const isActive = activeStep === index && !completeImmediately;

                    const classNames = [
                      isActivated ? style.activated : "",
                      isActive ? style.active : "",
                    ]
                      .join(" ")
                      .trim();

                    return (
                      <li key={index} className={classNames}>
                        <i>
                          {isActivated && <CheckIcon />}
                          {isActive && <LoaderIcon />}
                        </i>
                        <p className={isActive ? style.animatedText : ""}>{step}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
      <div className={`${style.plcyGnrtFtr} ${completeImmediately && style.scrollUpAnimation}`}>
        {showCompletion ? (
          <ButtonItem
            title="Download Policy"
            variante="orange"
            size="small"
            rightIcon={<DownloadIcon />}
            onClick={policyDownloadClick}
            className="w-auto"
          />
            ):(
              <>
            <div className={style.plcyGnrtFtrInfo}>
              {/* <p>Policy Loading... <span>{minDisplayPercentage}-{maxDisplayPercentage}%</span></p> */}
              <p>Policy Loading... <span>{runningPercentage}%</span></p>
              <ProgressBar
                className={style.plcyGnrtPgrss}
                now={runningPercentage}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}

function CheckIcon(){
  return (
    <>
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M0 8C0 3.58172 3.58172 0 8 0C12.4183 0 16 3.58172 16 8C16 12.4183 12.4183 16 8 16C3.58172 16 0 12.4183 0 8ZM11.8402 6.02206C12.0533 5.80905 12.0533 5.46368 11.8402 5.25067C11.6272 5.03766 11.2819 5.03766 11.0689 5.25067L6.72727 9.59225L4.93115 7.79612C4.71814 7.58311 4.37277 7.58311 4.15976 7.79612C3.94675 8.00914 3.94675 8.3545 4.15976 8.56751L6.34158 10.7493C6.55459 10.9623 6.89995 10.9623 7.11297 10.7493L11.8402 6.02206Z" fill="currentColor"/>
    </svg>
    </>
  );
}

function LoaderIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 50 50"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      {/* Static full circle (background) */}
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke="#EEE"
        strokeWidth="5"
      />

      {/* Rotating arc (foreground loader) */}
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke="#FFB400"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="94.25,31.42"  // ~75% visible
        strokeDashoffset="0"
      >
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 25 25"
          to="360 25 25"
          dur="1s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  );
}