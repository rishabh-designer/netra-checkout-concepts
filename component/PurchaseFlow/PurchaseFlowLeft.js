import React from "react";
import { useRouter } from "next/navigation";
import { getSessionStorage, SessionItem } from "@/utils";

import BackButton from "@/component/v3/FormElements/BackButton";
import PurchaseFlowStepper from "@/component/v4/PurchaseFlowStepper";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

import ReviewUserDetails from "@/component/v3/PaymentElements/ReviewUserDetails";
import WorkerDetails from "@/component/PurchaseFlow/WorkerDetails";
import CompanyDetails from "@/component/PurchaseFlow/CompanyDetails";
import KYC from "@/component/PurchaseFlow/KYC";
import ReviewStep from "@/component/PurchaseFlow/ReviewStep";
import MarineDetails from "@/component/PurchaseFlow/MarineProjectDetails";

import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";

import style from "@/assets/css/purchaseFlow.module.css";

export default function PurchaseFlowLeft({
  quoteUuid,
  companyUuid,
  onBackToQuotes,
  backHref,
  className,
  headerClassName,
  fixedHeader = false,
  stickyHeader = false,
}) {
  const router = useRouter();
  const userUuid =
    typeof window !== "undefined"
      ? getSessionStorage(SessionItem.USER_UUID)
      : "";

  const { currentStep, goToPreviousStep, stepsConfig: steps, STEP_CONSTANTS } =
    usePurchaseFlow();

  const shouldPinHeader = fixedHeader || stickyHeader;

  return (
    <div className={`${style.purchaseFlowLeft} ${className || ""}`}>
      <div
        className={`${style.purchaseFlowHdr} ${
          shouldPinHeader ? style.purchaseFlowHdrFixed : ""
        } ${headerClassName || ""}`}
      >
        <div className="d-flex align-items-center gap-2">
          <BackButton
            icon={<ArrowLeft />}
            onClick={() => {
              if (currentStep !== STEP_CONSTANTS.PRIMARY_DETAILS) {
                goToPreviousStep();
                return;
              }

              if (typeof onBackToQuotes === "function") {
                onBackToQuotes();
                return;
              }

              if (backHref) {
                router.replace(backHref);
                return;
              }

              const params = new URLSearchParams();
              if (quoteUuid) params.set("quote_uuid", quoteUuid);
              if (companyUuid) params.set("company_uuid", companyUuid);
              if (userUuid) params.set("user_uuid", userUuid);
              router.replace(`/quotes?${params.toString()}`);
            }}
            closeButton={true}
            customClass="position-static"
          />
          <h2 className="font28-b text-secondary d-inline-block m-0">
            {currentStep !== STEP_CONSTANTS.PRIMARY_DETAILS
              ? steps.find((step) => step.key === currentStep)?.page_title ||
                "Back"
              : steps.find((step) => step.key === currentStep)?.page_title}
          </h2>
        </div>
        {steps.length === 1 ? null : (
          <PurchaseFlowStepper
            steps={steps}
            activeStep={currentStep}
            customClass="mt-3"
          />
        )}
      </div>

      {currentStep === STEP_CONSTANTS.PRIMARY_DETAILS && <ReviewUserDetails />}
      {currentStep === STEP_CONSTANTS.PROJECT_DETAILS && <WorkerDetails />}
      {currentStep === STEP_CONSTANTS.MOP_PROJECT_DETAILS && <MarineDetails />}
      {currentStep === STEP_CONSTANTS.COMPANY_DETAILS && <CompanyDetails />}
      {currentStep === STEP_CONSTANTS.KYC_DETAILS && <KYC />}
      {currentStep === STEP_CONSTANTS.REVIEW && <ReviewStep />}
    </div>
  );
}
