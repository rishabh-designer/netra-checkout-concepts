import React, { useContext, useEffect, useState } from "react";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import StateContext from "@/StateContext";

import StepsContainer from "@/component/v3/PaymentElements/StepsCard/StepsContainer";
import FormTipsBadge from "@/component/v4/FormElements/FormTipsBadge";
import FormDetailCard from "@/component/v4/FormElements/FormDetailCard";
import ReviewEditModal from "./ReviewEditModal";
import ReviewUserDetails from "../v3/PaymentElements/ReviewUserDetails";
import WorkerDetails from "./WorkerDetails";
import CompanyDetails from "./CompanyDetails";
import KYC from "./KYC";
import ButtonItem from "../v3/Button";
import ArrowRight from "../v3/Icons/ArrowRight";
import dayjs from "dayjs";
import { getDocumentType } from "@/constant";
import MarineDetails from "./MarineProjectDetails";
import {
  Cholamandalam_MS_General_Insurance_Quote,
  isIciciLombardQuote,
} from "@/utils";
import { getFutureGeneraliPaymentFields } from "@/utils/futureGeneraliPayment";

function ReviewStep() {
  const {
    alternateContactPerson,
    alternateContactPersonDetails,
    userDetails,
    companyDetails,
    projectDetails,
    mopProjectDetails,
    orderSummaryData,
    STEP_CONSTANTS,
    isLoading,
    updateStep,
    isContinueDisabledEdit,
    isSoleProprietor,
    isSoleHaveGST,
    soleProprietorDetails,
    setIsReviewConfirmed,
    isHideShipmentInfo,
    refreshReviewDetails,
  } = usePurchaseFlow();
  const { currentProductId, selectedQuote } = useContext(StateContext);
  const { workerDetails, panIndiaRiskLocation } = projectDetails;
  const { data: mopProjectDetailsData } = mopProjectDetails;
  const isCholaSelected =
    selectedQuote?.insurer?.leadSchemaName ===
    Cholamandalam_MS_General_Insurance_Quote;
  const isIciciSelected = isIciciLombardQuote(selectedQuote);
  const [hostname, setHostname] = useState("");

  // Local states that will only update after successful API calls
  const [localSoleProprietorDetails, setLocalSoleProprietorDetails] = useState(
    soleProprietorDetails,
  );
  const [localPanIndiaRiskLocation, setLocalPanIndiaRiskLocation] =
    useState(panIndiaRiskLocation);
  const [localCompanyDetails, setLocalCompanyDetails] =
    useState(companyDetails);
  const [localWorkerDetails, setLocalWorkerDetails] = useState(workerDetails);
  const [localMopProjectDetails, setLocalMopProjectDetails] = useState(
    mopProjectDetailsData
  );

  const [showEditModal, setShowEditModal] = useState({});
  const futureGeneraliPaymentFields = getFutureGeneraliPaymentFields(
    orderSummaryData,
    hostname,
  );

  const hasUserDetails = Boolean(
    userDetails?.user_name &&
      userDetails?.company_name &&
      userDetails?.mobile &&
      userDetails?.email
  );

  const hasCompanyDetails =
    isSoleProprietor && !isSoleHaveGST
      ? Boolean(
          soleProprietorDetails?.pan_number ||
            soleProprietorDetails?.document_number
        )
      : Boolean(
          companyDetails?.id ||
            companyDetails?.address ||
            companyDetails?.pincode ||
            companyDetails?.pan_no ||
            companyDetails?.gst_no
        );

  const hasLocalCompanyDetails =
    isSoleProprietor && !isSoleHaveGST
      ? Boolean(
          localSoleProprietorDetails?.pan_number ||
            localSoleProprietorDetails?.document_number
        )
      : Boolean(
          localCompanyDetails?.id ||
            localCompanyDetails?.address ||
            localCompanyDetails?.pincode ||
            localCompanyDetails?.pan_no ||
            localCompanyDetails?.gst_no
        );

  useEffect(() => {
    if (window?.location?.hostname) {
      setHostname(window?.location?.hostname);
    }
  }, [window?.location?.hostname]);

  useEffect(() => {
    setIsReviewConfirmed(false);
  }, []);

  useEffect(() => {
    if (!hasUserDetails || !hasCompanyDetails) {
      refreshReviewDetails();
    }
  }, [hasCompanyDetails, hasUserDetails, refreshReviewDetails]);

  useEffect(() => {
    if (!hasLocalCompanyDetails && hasCompanyDetails) {
      setLocalCompanyDetails(companyDetails);
      setLocalSoleProprietorDetails(soleProprietorDetails);
    }
  }, [
    companyDetails,
    hasCompanyDetails,
    hasLocalCompanyDetails,
    soleProprietorDetails,
  ]);

  const handleEditClick = (step, value) => {
    console.log("Edit clicked for step:", step, value);
    setShowEditModal({
      show: true,
      type: step,
    });
  };

  return (
    <>
      <StepsContainer title="Details Shown On Policy" customClass="mb-4">
        <FormTipsBadge text="Please check your details once more before purchase." />
      </StepsContainer>
      <FormDetailCard
        title="Primary Policy Details"
        verified={true}
        onEditClick={() =>
          handleEditClick(STEP_CONSTANTS.PRIMARY_DETAILS, userDetails)
        }
        details={
          alternateContactPerson
            ? [
                {
                  label: "Full Name As Per PAN",
                  value: alternateContactPersonDetails?.buyer_name,
                },
                ...[
                  !(isSoleProprietor && !isSoleHaveGST) && {
                    label:
                      isSoleProprietor && isSoleHaveGST
                        ? "Trade Name As Per GSTIN"
                        : "Company Name As Per PAN Or GSTIN",
                    value: userDetails?.company_name,
                  },
                ],
                {
                  label: "Mobile Number",
                  value: alternateContactPersonDetails?.buyer_mobile,
                },
                {
                  label: "Email Address",
                  value: alternateContactPersonDetails?.buyer_email,
                },
              ]
            : [
                {
                  label: "Full Name As Per PAN",
                  value: userDetails?.user_name,
                },
                {
                  label: "Company Name As Per PAN Or GSTIN",
                  value: userDetails?.company_name,
                },
                { label: "Mobile Number", value: userDetails?.mobile },
                { label: "Email Address", value: userDetails?.email },
              ]
        }
        isEdit={false}
        isInitiallyExpanded={true}
      />
      {currentProductId === 7 && (
        <FormDetailCard
          title="Project Details"
          onEditClick={() =>
            handleEditClick(STEP_CONSTANTS.PROJECT_DETAILS, localWorkerDetails)
          }
          details={[
            {
              label: "Occupancy",
              value: localWorkerDetails?.occupancy,
            },
            {
              label: "Monthly Salary of Workers",
              value: localWorkerDetails?.totalSalary,
            },
            {
              label: "Number of Workers",
              value: localWorkerDetails?.totalEmployees,
            },
            ...((isCholaSelected || isIciciSelected) &&
            localWorkerDetails?.workerType?.name
              ? [
                  {
                    label: isIciciSelected ? "Nature of Work" : "Worker Type",
                    value: localWorkerDetails?.workerType?.name,
                  },
                ]
              : []),
            localPanIndiaRiskLocation
              ? {
                  label: "Risk Location",
                  value: "All India Coverage",
                }
              : {
                  label: "Risk PIN Code",
                  value: localWorkerDetails.pincode?.value,
                },
          ]}
          isEdit={false}
        />
      )}
      {currentProductId === 17 && (
        <FormDetailCard
          title="Project Details"
          onEditClick={() =>
            handleEditClick(
              STEP_CONSTANTS.MOP_PROJECT_DETAILS,
              localWorkerDetails
            )
          }
          details={[
            ...(isHideShipmentInfo
              ? []
              : [
                  {
                    label: "To Port Country Name",
                    value: localMopProjectDetails?.toPortCountryName?.value,
                  },
                  {
                    label: "To Port City Name",
                    value: localMopProjectDetails?.toPortCityName?.value,
                  },
                  {
                    label: "From Port Country Name",
                    value: localMopProjectDetails?.fromPortCountryName?.value,
                  },
                  {
                    label: "From Port City Name",
                    value: localMopProjectDetails?.fromPortCityName?.value,
                  },
                ]),
            {
              label: "Cargo Document Date",
              value: dayjs(localMopProjectDetails?.cargoDocumentDate).format(
                "DD/MM/YYYY"
              ),
            },
            {
              label: "Cargo Document Number",
              value: localMopProjectDetails?.cargoDocumentNumber,
            },
            {
              label: "Commodity Invoice Date",
              value: dayjs(localMopProjectDetails?.commodityInvoiceDate).format(
                "DD/MM/YYYY"
              ),
            },
            {
              label: "Commodity Invoice Number",
              value: localMopProjectDetails?.commodityInvoiceNumber,
            },
            {
              label: "Commodity Packing",
              value: localMopProjectDetails?.commodityPacking,
            },
            {
              label: "Voyage To",
              value: localMopProjectDetails?.voyageTo,
            },
            {
              label: "Voyage From",
              value: localMopProjectDetails?.voyageFrom,
            },
            {
              label: "Basic Coverage Deductible",
              value: localMopProjectDetails?.basicCoverageDeductible,
            },
            {
              label: "Departure Date",
              value: dayjs(localMopProjectDetails?.departureDate).format(
                "DD/MM/YYYY"
              ),
            },
          ]}
          isEdit={false}
        />
      )}

      <FormDetailCard
        title={
          isSoleProprietor && !isSoleHaveGST
            ? "Sole Proprietor Details"
            : "Company Details"
        }
        onEditClick={() =>
          handleEditClick(STEP_CONSTANTS.COMPANY_DETAILS, localCompanyDetails)
        }
        details={
          isSoleProprietor && !isSoleHaveGST
            ? [
                {
                  label: "Title",
                  value:
                    (
                      localSoleProprietorDetails?.salutation || ""
                    ).toLowerCase() === "miss"
                      ? "MS"
                      : localSoleProprietorDetails?.salutation,
                },
                {
                  label: "Marital Status",
                  value: localSoleProprietorDetails?.marital_status,
                },
                {
                  label: "Occupation",
                  value: localSoleProprietorDetails?.occupation,
                },
                {
                  label: "DOB",
                  value: dayjs(localSoleProprietorDetails?.dob).format(
                    "DD/MM/YYYY",
                  ),
                },
                {
                  label: "PAN Number",
                  value: localSoleProprietorDetails?.pan_number,
                },
              ]
            : [
                {
                  label: "Address",
                  value: localCompanyDetails?.address,
                  fullWidth: true,
                },
                { label: "Pincode", value: localCompanyDetails?.pincode },
                {
                  label: "Place of Incorporation",
                  value: localCompanyDetails?.place_of_incorporation,
                },
                {
                  label: "Incorporation Date",
                  value: dayjs(localCompanyDetails?.incorporation_date).format(
                    "DD/MM/YYYY",
                  ),
                },
              ]
        }
        isEdit={false}
      />
      <FormDetailCard
        title="KYC Details"
        onEditClick={() =>
          handleEditClick(STEP_CONSTANTS.KYC_DETAILS, localCompanyDetails)
        }
        details={
          isSoleProprietor && !isSoleHaveGST
            ? [
                {
                  label: getDocumentType(
                    localSoleProprietorDetails?.document_type,
                  ),
                  value: localSoleProprietorDetails?.document_number,
                },
                {
                  label:
                    getDocumentType(localSoleProprietorDetails?.document_type) +
                    " Front Upload",
                  value: localSoleProprietorDetails.document_file_1
                    ? "Yes"
                    : "No",
                },
                {
                  label:
                    getDocumentType(localSoleProprietorDetails?.document_type) +
                    " Back Upload",
                  value: localSoleProprietorDetails.document_file_2
                    ? "Yes"
                    : "No",
                },
                ...(isIciciSelected
                  ? [
                      {
                        label: "PAN Card Upload",
                        value: localCompanyDetails.pan_card ? "Yes" : "No",
                      },
                    ]
                  : []),
              ]
            : [
                { label: "GSTIN Number", value: localCompanyDetails?.gst_no },
                {
                  label: "GSTIN Upload",
                  value: localCompanyDetails.gst_file ? "Yes" : "No",
                },
                {
                  label: "PAN Card Number",
                  value: localCompanyDetails?.pan_no,
                },
                {
                  label: "PAN Card Upload",
                  value: localCompanyDetails.pan_card ? "Yes" : "No",
                },
              ]
        }
        isEdit={false}
      />
      <form
        name="fggeneral_from"
        method="post"
        action={futureGeneraliPaymentFields.PostUrl}
        id="fggeneral_from"
      >
        <input
          type="hidden"
          name="TransactionID"
          ng-model="tId"
          value={futureGeneraliPaymentFields.TransactionID}
          autoComplete="off"
        />
        <input
          type="hidden"
          name="PaymentOption"
          value={futureGeneraliPaymentFields.PaymentOption}
          autoComplete="off"
        />
        <input
          type="hidden"
          name="ResponseURL"
          value={futureGeneraliPaymentFields.ResponseURL}
          autoComplete="off"
        />
        <input
          type="hidden"
          name="ProposalNumber"
          value={futureGeneraliPaymentFields.ProposalNumber}
          autoComplete="off"
        />
        <input
          type="hidden"
          name="PremiumAmount"
          value={futureGeneraliPaymentFields.PremiumAmount}
          autoComplete="off"
        />
        <input
          type="hidden"
          name="UserIdentifier"
          value={futureGeneraliPaymentFields.UserIdentifier}
          autoComplete="off"
        />
        <input
          type="hidden"
          name="UserId"
          value={futureGeneraliPaymentFields.UserId}
          autoComplete="off"
        />
        <input
          type="hidden"
          name="FirstName"
          value={futureGeneraliPaymentFields.FirstName}
          autoComplete="off"
        />
        <input
          type="hidden"
          name="LastName"
          value={futureGeneraliPaymentFields.LastName}
          autoComplete="off"
        />
        <input
          type="hidden"
          name="Mobile"
          value={futureGeneraliPaymentFields.Mobile}
          autoComplete="off"
        />
        <input
          type="hidden"
          name="Email"
          value={futureGeneraliPaymentFields.Email}
          autoComplete="off"
        />
        <input
          type="hidden"
          name="CheckSum"
          value={futureGeneraliPaymentFields.CheckSum}
          autoComplete="off"
        />
        <button type="submit" id="submit_payment" className="d-none">
          submit
        </button>
      </form>

      <ReviewEditModal
        show={showEditModal.show}
        handleClose={() => setShowEditModal({})}
        title={showEditModal.type}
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
              title={"Confirm and Continue"}
              size="medium"
              isFontNormal={true}
              variante="secondary"
              rightIcon={<ArrowRight />}
              onClick={async () => {
                try {
                  const result = await updateStep(showEditModal.type);
                  if (result) {
                    // Only update local states after successful API call
                    if (showEditModal.type === STEP_CONSTANTS.PROJECT_DETAILS) {
                      setLocalWorkerDetails(workerDetails);
                      setLocalPanIndiaRiskLocation(panIndiaRiskLocation);
                    } else if (
                      showEditModal.type === STEP_CONSTANTS.MOP_PROJECT_DETAILS
                    ) {
                      setLocalMopProjectDetails(mopProjectDetailsData);
                    } else if (
                      showEditModal.type === STEP_CONSTANTS.COMPANY_DETAILS
                    ) {
                      setLocalCompanyDetails(companyDetails);
                      setLocalSoleProprietorDetails(soleProprietorDetails);
                    } else if (
                      showEditModal.type === STEP_CONSTANTS.KYC_DETAILS
                    ) {
                      setLocalCompanyDetails(companyDetails);
                      setLocalSoleProprietorDetails(soleProprietorDetails);
                    }
                    setShowEditModal({});
                  }
                } catch (error) {
                  console.error("Error updating step:", error);
                  // Don't update local states if API call fails
                }
              }}
              className="w-100"
              loading={isLoading}
              disabled={isLoading || isContinueDisabledEdit(showEditModal.type)}
            />
          </div>
        }
      >
        {showEditModal.type === STEP_CONSTANTS.PRIMARY_DETAILS && (
          <ReviewUserDetails isReview />
        )}
        {showEditModal.type === STEP_CONSTANTS.PROJECT_DETAILS && (
          <WorkerDetails isReview />
        )}
        {showEditModal.type === STEP_CONSTANTS.COMPANY_DETAILS && (
          <CompanyDetails isReview />
        )}
        {showEditModal.type === STEP_CONSTANTS.MOP_PROJECT_DETAILS && (
          <MarineDetails isReview />
        )}
        {showEditModal.type === STEP_CONSTANTS.KYC_DETAILS && <KYC isReview />}
      </ReviewEditModal>
    </>
  );
}

export default ReviewStep;
