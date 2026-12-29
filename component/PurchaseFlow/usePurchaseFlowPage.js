import React, { useContext, useEffect } from "react";
import dayjs from "dayjs";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getSessionStorage,
  isValidQueryValue,
  isIciciLombardQuote,
  resolveCompanyUuid,
  resolveQuoteUuid,
  SessionItem,
} from "@/utils";
import StateContext from "@/StateContext";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import ButtonItem from "@/component/v3/Button";
import ReviewUserDetails from "@/component/v3/PaymentElements/ReviewUserDetails";
import KYC from "@/component/PurchaseFlow/KYC";
import WorkerDetails from "@/component/PurchaseFlow/WorkerDetails";
import CompanyDetails from "@/component/PurchaseFlow/CompanyDetails";
import ReviewStep from "@/component/PurchaseFlow/ReviewStep";
import MarineDetails from "@/component/PurchaseFlow/MarineProjectDetails";
import HdfcKycOtpModal from "@/component/PurchaseFlow/HdfcKycOtpModal";
import InsureFailurePopup from "@/component/v3/PaymentElements/InsureFailurePopup";
import InsurerLoaderPopup from "@/component/v3/PaymentElements/InsurerLoaderPopup";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import SuccessModal from "@/component/v3/Modal/SuccessModal";
import RetryKYCModal from "@/component/PurchaseFlow/ReviewEditModal";
import {
  trackCompanyDetailsReviewed,
  trackCompanyDetailsStepVisited,
  trackKycCompleted,
  trackKycStepVisited,
  trackPolicyDetailsPageVisited,
  trackPolicyDetailsPageSubmitted,
  trackProjectDetailsStepSubmitted,
  trackProjectDetailsStepVisited,
  trackReviewDetails,
  trackReviewStepVisited,
  trackSolePropsStepSubmitted,
  trackSolePropsStepVisited,
} from "@/utils/analytics/mixpanel";

/**
 * Purchase flow page logic, shared by the classic page and the BimaNetra
 * checkout. State and API calls live in PurchaseFlowContext.
 */
export default function usePurchaseFlowPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const quote_uuid = resolveQuoteUuid(searchParams.get("quote_uuid"));
  const company_uuid = resolveCompanyUuid(searchParams.get("company_uuid"));
  const queryUserUuid = searchParams.get("user_uuid");
  const storedUserUuid =
    typeof window !== "undefined"
      ? getSessionStorage(SessionItem.USER_UUID)
      : "";
  const userUuid = queryUserUuid || storedUserUuid || "";
  const { currentProduct, currentClient, selectedQuote } =
    useContext(StateContext);
  const stepVisitedTracked = React.useRef({});

  const {
    currentStep,
    goToNextStep,
    goToPreviousStep,
    isContinueDisabled,
    stepsConfig: steps,
    STEP_CONSTANTS,
    isLoading,
    showAlertPolicy,
    handleCloseAlertPolicy,
    showInsurerLoader,
    showHdfcKycOtpModal,
    setShowHdfcKycOtpModal,
    hdfcKycOtpDetails,
    hdfcKycOtpLoading,
    handleHdfcKycOtpVerify,
    showKYCFailure,
    setShowKYCFailure,
    kycFailureVariant,
    isWorkerDetailsChanged,
    projectDetails,
    mopProjectDetails,
    userDetails,
    alternateContactPerson,
    alternateContactPersonDetails,
    companyDetails,
    soleProprietorDetails,
    orderSummaryData,
    showRetryKYCModal,
    retryKYCStep,
    handleRetryKYC,
    closeRetryKYCModal,
    completeRetryKYC,
    setShowRetryKYCModal,
    isSoleProprietor,
    isSoleHaveGST,
  } = usePurchaseFlow();

  useEffect(() => {
    setShowRetryKYCModal(false);
  }, []);

  useEffect(() => {
    const queryQuoteUuid = searchParams.get("quote_uuid");
    const queryCompanyUuid = searchParams.get("company_uuid");

    if (
      (isValidQueryValue(queryQuoteUuid) || queryQuoteUuid === null) &&
      (isValidQueryValue(queryCompanyUuid) || queryCompanyUuid === null)
    ) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());

    if (!isValidQueryValue(queryQuoteUuid)) {
      if (quote_uuid) {
        params.set("quote_uuid", quote_uuid);
      } else {
        params.delete("quote_uuid");
      }
    }

    if (!isValidQueryValue(queryCompanyUuid)) {
      if (company_uuid) {
        params.set("company_uuid", company_uuid);
      } else {
        params.delete("company_uuid");
      }
    }

    router.replace(`/quotes/purchase-flow?${params.toString()}`);
  }, [company_uuid, quote_uuid, router, searchParams]);

  const getQuoteUuid = () => quote_uuid || selectedQuote?.quote_uuid || "";

  const getUserDetailsProperties = () => ({
    "Buy For Another": alternateContactPerson ? "yes" : "no",
    ...(alternateContactPerson
      ? {
          "Buyer Name": alternateContactPersonDetails?.buyer_name,
          "Buyer Email": alternateContactPersonDetails?.buyer_email,
          "Buyer Mobile": alternateContactPersonDetails?.buyer_mobile,
        }
      : {}),
    "Full Name": userDetails?.user_name,
    "Company Name":
      isSoleProprietor && !isSoleHaveGST ? "" : userDetails?.company_name,
    Mobile: userDetails?.mobile,
    Email: userDetails?.email,
  });

  const getProjectDetailsProperties = () => {
    const workerDetails = projectDetails?.workerDetails || {};

    return {
      "Worker Details": workerDetails?.occupancy,
      "No of worker": workerDetails?.totalEmployees,
      "Monthly Salary": workerDetails?.totalSalary,
      "Type of Business": workerDetails?.workerType?.name,
      "Risk Location To Be Covered": projectDetails?.panIndiaRiskLocation
        ? "All India Coverage"
        : "Specific",
    };
  };

  const getMopProjectDetailsProperties = () => {
    const details = mopProjectDetails?.data || {};

    return {
      "To Port Country Name": details?.toPortCountryName?.value,
      "To Port City Name": details?.toPortCityName?.value,
      "From Port Country Name": details?.fromPortCountryName?.value,
      "From Port City Name": details?.fromPortCityName?.value,
      "Cargo Document Date": details?.cargoDocumentDate,
      "Cargo Document Number": details?.cargoDocumentNumber,
      "Commodity Invoice Date": details?.commodityInvoiceDate,
      "Commodity Invoice Number": details?.commodityInvoiceNumber,
      "Commodity Packing": details?.commodityPacking,
      "Voyage To": details?.voyageTo,
      "Voyage From": details?.voyageFrom,
      "Basic Coverage Deductible": details?.basicCoverageDeductible,
      "Departure Date": details?.departureDate,
    };
  };

  const getCompanyDetailsProperties = () => ({
    Address: companyDetails?.address,
    "Place of Incorporation": companyDetails?.place_of_incorporation,
    Pincode: companyDetails?.pincode,
    DOI: companyDetails?.incorporation_date,
  });

  const getCompanyKycProperties = () => ({
    "GST Number": companyDetails?.gst_no,
    "Pan Number": companyDetails?.pan_no,
    "GST File upload": companyDetails?.gst_file ? "yes" : "no",
    "Pan File upload": companyDetails?.pan_card ? "yes" : "no",
  });

  const getSolePropsProperties = () => ({
    Title: soleProprietorDetails?.salutation,
    Marital_Status: soleProprietorDetails?.marital_status,
    Occupation: soleProprietorDetails?.occupation,
    DOB: soleProprietorDetails?.dob
      ? dayjs(soleProprietorDetails.dob).format("DD-MMM-YYYY")
      : "",
    "PAN number": soleProprietorDetails?.pan_number,
  });

  const getSoleKycProperties = () => ({
    "Type of document": soleProprietorDetails?.document_type,
    "Document number": soleProprietorDetails?.document_number,
  });

  const getReviewProperties = () => {
    const premium =
      orderSummaryData?.net_premium ||
      orderSummaryData?.premium ||
      selectedQuote?.premium;

    return {
      Premium: premium,
      "Gross Premium":
        orderSummaryData?.total_premium ||
        (premium ? (Number(premium) * 1.18).toFixed(2) : ""),
      GST: orderSummaryData?.gst,
      "Stamp Duty": orderSummaryData?.stamp_duty || orderSummaryData?.stampDuty,
      "Insurer Name":
        selectedQuote?.insurer?.fullName ||
        selectedQuote?.fullName ||
        selectedQuote?.insurerName,
      "Insurer ID": selectedQuote?.insurer?.id || selectedQuote?.id,
      "Product Name": currentProduct?.name,
      "Product ID": currentProduct?.id,
      User_name: currentClient?.name || userDetails?.user_name,
      "User ID": currentClient?.id,
      "Company Name": currentClient?.companyName || userDetails?.company_name,
      "Company ID": currentClient?.company_id,
      "Quote Item UUID": selectedQuote?.quote_item_uuid,
    };
  };

  useEffect(() => {
    const quoteUuid = getQuoteUuid();
    const visitedKey = `${currentStep}-${quoteUuid}`;
    if (stepVisitedTracked.current[visitedKey]) return;

    if (currentStep === STEP_CONSTANTS.PRIMARY_DETAILS) {
      trackPolicyDetailsPageVisited({ quoteUuid });
    } else if (
      currentStep === STEP_CONSTANTS.PROJECT_DETAILS ||
      currentStep === STEP_CONSTANTS.MOP_PROJECT_DETAILS
    ) {
      trackProjectDetailsStepVisited({ quoteUuid });
    } else if (currentStep === STEP_CONSTANTS.COMPANY_DETAILS) {
      if (isSoleProprietor && !isSoleHaveGST) {
        trackSolePropsStepVisited({ quoteUuid });
      } else {
        trackCompanyDetailsStepVisited({ quoteUuid });
      }
    } else if (currentStep === STEP_CONSTANTS.KYC_DETAILS) {
      trackKycStepVisited({ quoteUuid });
    } else if (currentStep === STEP_CONSTANTS.REVIEW) {
      trackReviewStepVisited(getReviewProperties());
    }

    stepVisitedTracked.current[visitedKey] = true;
  }, [
    STEP_CONSTANTS.COMPANY_DETAILS,
    STEP_CONSTANTS.KYC_DETAILS,
    STEP_CONSTANTS.MOP_PROJECT_DETAILS,
    STEP_CONSTANTS.PRIMARY_DETAILS,
    STEP_CONSTANTS.PROJECT_DETAILS,
    STEP_CONSTANTS.REVIEW,
    currentStep,
    isSoleHaveGST,
    isSoleProprietor,
    orderSummaryData,
    quote_uuid,
    selectedQuote,
  ]);

  const trackStepSubmitted = (step) => {
    const quoteUuid = getQuoteUuid();

    if (step === STEP_CONSTANTS.PRIMARY_DETAILS) {
      trackPolicyDetailsPageSubmitted({
        quoteUuid,
        details: getUserDetailsProperties(),
      });
    } else if (
      step === STEP_CONSTANTS.PROJECT_DETAILS ||
      step === STEP_CONSTANTS.MOP_PROJECT_DETAILS
    ) {
      trackProjectDetailsStepSubmitted({
        quoteUuid,
        details:
          step === STEP_CONSTANTS.MOP_PROJECT_DETAILS
            ? getMopProjectDetailsProperties()
            : getProjectDetailsProperties(),
      });
    } else if (step === STEP_CONSTANTS.COMPANY_DETAILS) {
      if (isSoleProprietor && !isSoleHaveGST) {
        trackSolePropsStepSubmitted({
          quoteUuid,
          details: getSolePropsProperties(),
        });
      } else {
        trackCompanyDetailsReviewed({
          quoteUuid,
          details: getCompanyDetailsProperties(),
        });
      }
    } else if (step === STEP_CONSTANTS.KYC_DETAILS) {
      trackKycCompleted({
        quoteUuid,
        details:
          isSoleProprietor && !isSoleHaveGST
            ? getSoleKycProperties()
            : getCompanyKycProperties(),
      });
    } else if (step === STEP_CONSTANTS.REVIEW) {
      trackReviewDetails({ quoteItemUuid: selectedQuote?.quote_item_uuid });
    }
  };

  const handleStepChange = async () => {
    const step = currentStep;
    if (step === STEP_CONSTANTS.REVIEW) {
      trackStepSubmitted(step);
      await goToNextStep();
      return;
    }

    const result = await goToNextStep();
    if (result) {
      trackStepSubmitted(step);
    }
  };
  const insurerLoaderSteps = [
    "Reviewing Primary Details",
    "Reviewing Project Details",
    "Reviewing KYC Details",
    isSoleProprietor && !isSoleHaveGST
      ? "Reviewing Sole Proprietor Details"
      : "Reviewing Company Details",
    "Almost Done!",
    "Payment Link Ready!",
  ];

  const goBack = () => {
    if (currentStep !== STEP_CONSTANTS.PRIMARY_DETAILS) goToPreviousStep();
    else router.replace(`/quotes?quote_uuid=${quote_uuid}&company_uuid=${company_uuid}`);
  };

  const stepTitle =
    steps.find((step) => step.key === currentStep)?.page_title ||
    (currentStep !== STEP_CONSTANTS.PRIMARY_DETAILS ? "Back" : "");

  const stepForm = (
    <>
      {currentStep === STEP_CONSTANTS.PRIMARY_DETAILS && (
        <ReviewUserDetails />
      )}
      {currentStep === STEP_CONSTANTS.PROJECT_DETAILS && (
        <WorkerDetails />
      )}
      {currentStep === STEP_CONSTANTS.MOP_PROJECT_DETAILS && (
        <MarineDetails />
      )}
      {currentStep === STEP_CONSTANTS.COMPANY_DETAILS && (
        <CompanyDetails />
      )}
      {currentStep === STEP_CONSTANTS.KYC_DETAILS && <KYC />}
      {currentStep === STEP_CONSTANTS.REVIEW && <ReviewStep />}
    </>
  );

  const continueButton = {
    title:
      isWorkerDetailsChanged && currentStep === STEP_CONSTANTS.PROJECT_DETAILS
        ? isIciciLombardQuote(selectedQuote)
          ? "Update price"
          : "Update"
        : currentStep === STEP_CONSTANTS.REVIEW
          ? "Make Payment"
          : "Save & Continue",
    variante: currentStep === STEP_CONSTANTS.REVIEW ? "orange" : "violet",
    onClick: handleStepChange,
    loading: isLoading,
    disabled:
      isLoading ||
      isContinueDisabled ||
      (currentStep === STEP_CONSTANTS.PROJECT_DETAILS &&
        (!projectDetails.workerDetails.totalSalary ||
          parseInt(projectDetails.workerDetails.totalSalary) < 5000)),
  };

  const modals = (
    <>
      <InsureFailurePopup
        show={showAlertPolicy}
        handleClose={handleCloseAlertPolicy}
      />
      <InsurerLoaderPopup show={showInsurerLoader} steps={insurerLoaderSteps} />

      <HdfcKycOtpModal
        show={showHdfcKycOtpModal}
        handleClose={() => setShowHdfcKycOtpModal(false)}
        details={hdfcKycOtpDetails}
        onVerify={handleHdfcKycOtpVerify}
        loading={hdfcKycOtpLoading}
      />

      <SuccessModal
        show={showKYCFailure}
        heading={
          kycFailureVariant === "serviceUnavailable"
            ? "KYC Verification couldn’t be completed"
            : "There Is an Issue With Your KYC"
        }
          headingColor="#4100CF"
          description={
          kycFailureVariant === "serviceUnavailable"
            ? `KYC service for this ${selectedQuote?.insurer?.name || "insurer"} is temporarily unavailable.`
            : `Your KYC could not be completed because ${isSoleProprietor
              ? isSoleHaveGST
                ? "Trade Name As Per GSTIN"
                : "Full Name as per PAN"
              : "Company Name As Per PAN Or GSTIN"
              } does not match the document, or the document itself is unclear. Please try again.`
        }
        isShield={true}
        footer={
          <>
            <ButtonItem
              title={
                kycFailureVariant === "serviceUnavailable"
                  ? "Select another insurer"
                  : "Choose Another Insurer"
              }
              variante={
                kycFailureVariant === "serviceUnavailable"
                  ? "secondary"
                  : "ghost-violet"
              }
              size="medium"
              onClick={() => {
                setShowKYCFailure(false);
                const params = new URLSearchParams();
                if (quote_uuid) params.set("quote_uuid", quote_uuid);
                if (company_uuid) params.set("company_uuid", company_uuid);
                if (userUuid) params.set("user_uuid", userUuid);
                router.push(`/quotes?${params.toString()}`);
              }}
              className="w-100"
            />
            {kycFailureVariant !== "serviceUnavailable" && (
              <ButtonItem
                title="Retry Again"
                variante="secondary"
                size="medium"
                onClick={handleRetryKYC}
                className="w-100"
              />
            )}
          </>
        }
      />

      <RetryKYCModal
        show={showRetryKYCModal}
        handleClose={closeRetryKYCModal}
        title={retryKYCStep}
        footerButton={
          <div
            style={{
              backgroundColor: "var(--whiteBg)",
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              padding: "24px",
              borderTop: "1px solid var(--greyBg)",
              boxShadow: "0 8px 24px 0 #A9ACB199",
              zIndex: 9,
            }}
          >
            <ButtonItem
              id="purchase-flow-confirm-and-continue-btn"
              title={"Confirm and Review"}
              size="medium"
              isFontNormal={true}
              variante="violet"
              rightIcon={<ArrowRight />}
              onClick={completeRetryKYC}
              className="w-100"
              loading={isLoading}
              disabled={isLoading || isContinueDisabled}
            />
          </div>
        }
      >
        {retryKYCStep === STEP_CONSTANTS.PRIMARY_DETAILS && (
          <ReviewUserDetails isRetry isReview />
        )}
        {retryKYCStep === STEP_CONSTANTS.KYC_DETAILS && (
          <KYC isRetry isReview />
        )}
      </RetryKYCModal>
    </>
  );

  return {
    steps,
    currentStep,
    STEP_CONSTANTS,
    quote_uuid,
    company_uuid,
    goBack,
    stepTitle,
    stepForm,
    continueButton,
    modals,
  };
}
